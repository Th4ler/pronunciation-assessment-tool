<?php
/**
 * ESL Pronunciation Assessment API
 * PHP backend using Azure Speech Services REST API
 * 
 * This endpoint receives audio files and returns pronunciation assessment scores
 */

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);

// Load configuration
$config = require __DIR__ . '/../config/config.php';

// Set response header
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle CORS preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

try {
    // Check if audio file was uploaded
    if (!isset($_FILES['audio']) || $_FILES['audio']['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode(['error' => 'No audio file provided']);
        exit;
    }

    // Check if reference sentence was provided
    if (!isset($_POST['sentence']) || empty($_POST['sentence'])) {
        http_response_code(400);
        echo json_encode(['error' => 'No reference sentence provided']);
        exit;
    }

    $audioFile = $_FILES['audio']['tmp_name'];
    $referenceSentence = $_POST['sentence'];
    $audioSize = $_FILES['audio']['size'];

    error_log("Audio file size: $audioSize bytes");
    error_log("Reference sentence: $referenceSentence");

    // Read audio file
    $audioData = file_get_contents($audioFile);
    if ($audioData === false) {
        throw new Exception('Failed to read audio file');
    }

    // Prepare Azure API request
    $azureKey = $config['azure_key'];
    $azureRegion = $config['azure_region'];
    $language = $config['language'];

    if (empty($azureKey) || empty($azureRegion)) {
        throw new Exception('Azure credentials not configured');
    }

    // Build pronunciation assessment parameters
    $assessmentParams = [
        'ReferenceText' => $referenceSentence,
        'GradingSystem' => 'HundredMark',
        'Granularity' => 'Phoneme',
        'EnableMiscue' => true
    ];

    $assessmentJson = json_encode($assessmentParams);
    $assessmentHeader = base64_encode($assessmentJson);

    // Azure Speech API endpoint
    $endpoint = "https://$azureRegion.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1";
    $url = $endpoint . "?language=$language&format=detailed";

    // Prepare cURL request
    $ch = curl_init($url);
    
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $audioData,
        CURLOPT_HTTPHEADER => [
            'Ocp-Apim-Subscription-Key: ' . $azureKey,
            'Content-Type: audio/wav',
            'Pronunciation-Assessment: ' . $assessmentHeader
        ],
        CURLOPT_TIMEOUT => 30,
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => false
    ]);

    error_log("Sending request to Azure API: $url");

    // Execute request
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);

    if ($curlError) {
        throw new Exception("cURL error: $curlError");
    }

    error_log("Azure API response code: $httpCode");

    if ($httpCode !== 200) {
        error_log("Azure API error response: $response");
        throw new Exception("Azure API returned status $httpCode");
    }

    // Parse Azure response
    $azureResponse = json_decode($response, true);
    if ($azureResponse === null) {
        throw new Exception('Invalid JSON response from Azure API');
    }

    error_log("Azure response: " . json_encode($azureResponse));

    // Format response for frontend
    $formattedResponse = formatAssessmentResults($azureResponse);

    http_response_code(200);
    echo json_encode($formattedResponse);

} catch (Exception $e) {
    error_log("Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}

/**
 * Format Azure assessment results for frontend display
 */
function formatAssessmentResults($azureResponse) {
    $formatted = [
        'overall_score' => 0,
        'accuracy_score' => 0,
        'fluency_score' => 0,
        'completeness_score' => 0,
        'words' => [],
        'errors' => []
    ];

    // Check if recognition was successful
    if (!isset($azureResponse['NBest']) || empty($azureResponse['NBest'])) {
        return $formatted;
    }

    $nBest = $azureResponse['NBest'][0];

    // Try to extract sentence-level PronunciationAssessment (if available)
    if (isset($nBest['PronunciationAssessment'])) {
        $pa = $nBest['PronunciationAssessment'];
        $formatted['overall_score'] = round($pa['PronScore'] ?? $pa['AccuracyScore'] ?? 0);
        $formatted['accuracy_score'] = round($pa['AccuracyScore'] ?? 0);
        $formatted['fluency_score'] = round($pa['FluencyScore'] ?? 0);
        $formatted['completeness_score'] = round($pa['CompletenessScore'] ?? 0);
    } else {
        // Fallback: calculate from word-level data
        $formatted['accuracy_score'] = round($nBest['AccuracyScore'] ?? 0);
    }

    // Extract word-level results
    $wordAccuracyScores = [];
    $phonemeAccuracyScores = [];
    
    if (isset($nBest['Words'])) {
        foreach ($nBest['Words'] as $word) {
            $wordAccuracy = $word['AccuracyScore'] ?? 0;
            $wordAccuracyScores[] = $wordAccuracy;
            
            $wordData = [
                'word' => $word['Word'] ?? 'unknown',
                'accuracy_score' => round($wordAccuracy),
                'error_type' => 'None'
            ];

            // Determine error type based on accuracy
            if ($wordAccuracy < 50) {
                $wordData['error_type'] = 'Mispronounced';
            } elseif ($wordAccuracy < 80) {
                $wordData['error_type'] = 'Partial';
            }

            $formatted['words'][] = $wordData;

            // Collect errors
            if ($wordAccuracy < 80) {
                $formatted['errors'][] = [
                    'word' => $word['Word'] ?? 'unknown',
                    'message' => $wordAccuracy < 50 ? 'Mispronounced' : 'Needs improvement'
                ];
            }
            
            // Collect phoneme accuracy scores for fluency calculation (if not already set)
            if ($formatted['fluency_score'] === 0 && isset($word['Phonemes'])) {
                foreach ($word['Phonemes'] as $phoneme) {
                    $phonemeAccuracyScores[] = $phoneme['AccuracyScore'] ?? 0;
                }
            }
        }
    }

    // If fluency score wasn't set from PronunciationAssessment, calculate from phonemes
    if ($formatted['fluency_score'] === 0 && !empty($phonemeAccuracyScores)) {
        $formatted['fluency_score'] = round(array_sum($phonemeAccuracyScores) / count($phonemeAccuracyScores));
    }

    // If completeness score wasn't set from PronunciationAssessment, calculate it
    if ($formatted['completeness_score'] === 0) {
        $formatted['completeness_score'] = count($formatted['errors']) === 0 ? 100 : 
            round(((count($formatted['words']) - count($formatted['errors'])) / count($formatted['words'])) * 100);
    }

    // If overall score wasn't set from PronunciationAssessment, calculate weighted average
    if ($formatted['overall_score'] === 0) {
        $formatted['overall_score'] = round(
            ($formatted['accuracy_score'] * 0.5) +
            ($formatted['fluency_score'] * 0.3) +
            ($formatted['completeness_score'] * 0.2)
        );
    }

    return $formatted;
}
?>
