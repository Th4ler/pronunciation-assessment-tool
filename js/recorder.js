/**
 * ESL Pronunciation Tool - Recorder Module
 * Handles audio recording, API communication, and result display
 */

class PronunciationRecorder {
    constructor() {
        this.mediaRecorder = null;
        this.audioChunks = [];
        this.isRecording = false;
        this.recordingStartTime = null;
        this.recordingDurationInterval = null;
        this.selectedSentence = 'The quick brown fox jumps over the lazy dog.';
        this.currentSentenceIndex = 0;
        this.sentences = [
            'The quick brown fox jumps over the lazy dog.',
            'I would like to order a coffee, please.',
            'Can you help me find the nearest train station?',
            'The weather is beautiful today, isn\'t it?',
            'I have been learning English for three years.'
        ];
        
        this.initializeElements();
        this.attachEventListeners();
        
        console.log('PronunciationRecorder initialized');
    }

    /**
     * Cache DOM elements for performance
     */
    initializeElements() {
        this.recordBtn = document.getElementById('recordBtn');
        this.recordingStatus = document.getElementById('recordingStatus');
        this.recordingDuration = document.getElementById('recordingDuration');
        this.activeSentence = document.getElementById('activeSentence');
        this.resultsSection = document.getElementById('resultsSection');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        this.errorMessage = document.getElementById('errorMessage');
        this.sentenceBtns = document.querySelectorAll('.sentence-btn');
        this.retryBtn = document.getElementById('retryBtn');
        this.nextBtn = document.getElementById('nextBtn');
    }

    /**
     * Attach event listeners to interactive elements
     */
    attachEventListeners() {
        this.recordBtn.addEventListener('click', () => this.toggleRecording());
        
        this.sentenceBtns.forEach((btn, index) => {
            btn.addEventListener('click', (e) => {
                this.selectSentence(e.target);
                this.currentSentenceIndex = index;
            });
        });

        // Action buttons
        if (this.retryBtn) {
            this.retryBtn.addEventListener('click', () => this.resetForRetry());
        }
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.nextSentence());
        }
    }

    /**
     * Handle sentence selection
     */
    selectSentence(button) {
        // Remove active class from all buttons
        this.sentenceBtns.forEach(btn => btn.classList.remove('active'));
        
        // Add active class to clicked button
        button.classList.add('active');
        
        // Update selected sentence
        this.selectedSentence = button.dataset.sentence;
        this.activeSentence.textContent = this.selectedSentence;
        
        console.log('Selected sentence:', this.selectedSentence);
    }

    /**
     * Reset UI for retry
     */
    resetForRetry() {
        this.resultsSection.classList.add('hidden');
        this.recordingStatus.textContent = 'Ready to record';
        this.recordingDuration.textContent = '00:00';
        this.recordBtn.focus();
    }

    /**
     * Move to next sentence
     */
    nextSentence() {
        this.currentSentenceIndex = (this.currentSentenceIndex + 1) % this.sentences.length;
        const nextBtn = this.sentenceBtns[this.currentSentenceIndex];
        this.selectSentence(nextBtn);
        nextBtn.classList.add('active');
        this.resetForRetry();
    }

    /**
     * Toggle recording on/off
     */
    async toggleRecording() {
        if (!this.isRecording) {
            await this.startRecording();
        } else {
            await this.stopRecording();
        }
    }

    /**
     * Start audio recording
     */
    async startRecording() {
        try {
            console.log('Starting recording...');
            
            // Request microphone access
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            // Create MediaRecorder instance
            this.mediaRecorder = new MediaRecorder(stream);
            this.audioChunks = [];
            
            // Collect audio data
            this.mediaRecorder.ondataavailable = (event) => {
                this.audioChunks.push(event.data);
            };
            
            // Start recording
            this.mediaRecorder.start();
            this.isRecording = true;
            this.recordingStartTime = Date.now();
            
            // Update UI
            this.recordBtn.classList.add('recording');
            this.recordingStatus.textContent = 'Recording...';
            this.recordingStatus.style.color = '#ef4444';
            
            // Start duration timer
            this.startDurationTimer();
            
            // Hide previous results
            this.resultsSection.classList.add('hidden');
            this.errorMessage.classList.add('hidden');
            
            console.log('Recording started');
        } catch (error) {
            console.error('Microphone access denied:', error);
            this.showError('Microphone access denied. Please allow microphone permissions.');
        }
    }

    /**
     * Stop audio recording and send for analysis
     */
    async stopRecording() {
        try {
            console.log('Stopping recording...');
            
            // Stop recording
            this.mediaRecorder.stop();
            this.isRecording = false;
            
            // Stop all audio tracks
            this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
            
            // Update UI
            this.recordBtn.classList.remove('recording');
            this.recordingStatus.textContent = 'Processing...';
            this.recordingStatus.style.color = '#6b7280';
            
            // Stop duration timer
            clearInterval(this.recordingDurationInterval);
            
            // Wait for recording to finish
            await new Promise(resolve => {
                this.mediaRecorder.onstop = resolve;
            });
            
            // Convert recorded audio to WAV format
            const audioBlob = await this.convertToWav(this.audioChunks);
            console.log('WAV blob created, size:', audioBlob.size, 'bytes');
            
            // Send to server for analysis
            await this.analyzeAudio(audioBlob);
            
        } catch (error) {
            console.error('Error stopping recording:', error);
            this.showError('Error processing recording. Please try again.');
        }
    }

    /**
     * Convert recorded audio chunks to WAV format using Web Audio API
     */
    async convertToWav(audioChunks) {
        // Create a blob from the chunks
        const recordedBlob = new Blob(audioChunks, { type: this.mediaRecorder.mimeType });
        
        // Decode the audio data
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const arrayBuffer = await recordedBlob.arrayBuffer();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        
        // Get the audio data
        const rawData = audioBuffer.getChannelData(0);
        const sampleRate = audioBuffer.sampleRate;
        
        // Convert to WAV
        return this.encodeWav(rawData, sampleRate);
    }

    /**
     * Encode raw audio data to WAV format
     */
    encodeWav(rawData, sampleRate) {
        const frameLength = rawData.length;
        const numberOfChannels = 1;
        const bitDepth = 16;
        
        const bytesPerSample = bitDepth / 8;
        const blockAlign = numberOfChannels * bytesPerSample;
        
        const wavDataByteLength = frameLength * numberOfChannels * bytesPerSample;
        const headerByteLength = 44; // Correct WAV header size
        const totalLength = headerByteLength + wavDataByteLength;
        
        const waveFileData = new ArrayBuffer(totalLength);
        const waveFileView = new DataView(waveFileData);
        
        const writeString = (offset, string) => {
            for (let i = 0; i < string.length; i++) {
                waveFileView.setUint8(offset + i, string.charCodeAt(i));
            }
        };
        
        // RIFF identifier
        writeString(0, 'RIFF');
        // file length (total size - 8)
        waveFileView.setUint32(4, 36 + wavDataByteLength, true);
        // RIFF type
        writeString(8, 'WAVE');
        // format chunk identifier
        writeString(12, 'fmt ');
        // format chunk length
        waveFileView.setUint32(16, 16, true);
        // sample format (PCM)
        waveFileView.setUint16(20, 1, true);
        // channel count
        waveFileView.setUint16(22, numberOfChannels, true);
        // sample rate
        waveFileView.setUint32(24, sampleRate, true);
        // avg. bytes/sec
        waveFileView.setUint32(28, sampleRate * blockAlign, true);
        // block-align
        waveFileView.setUint16(32, blockAlign, true);
        // 16-bit samples
        waveFileView.setUint16(34, bitDepth, true);
        // data chunk identifier
        writeString(36, 'data');
        // data chunk length
        waveFileView.setUint32(40, wavDataByteLength, true);
        
        // Write the PCM samples starting at offset 44
        let index = 44;
        for (let i = 0; i < frameLength; i++) {
            const sample = Math.max(-1, Math.min(1, rawData[i]));
            waveFileView.setInt16(index, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
            index += 2;
        }
        
        return new Blob([waveFileData], { type: 'audio/wav' });
    }

    /**
     * Update recording duration display
     */
    startDurationTimer() {
        let seconds = 0;
        this.recordingDurationInterval = setInterval(() => {
            seconds++;
            const mins = Math.floor(seconds / 60);
            const secs = seconds % 60;
            this.recordingDuration.textContent = 
                `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        }, 1000);
    }

    /**
     * Send audio to backend for pronunciation analysis
     */
    async analyzeAudio(audioBlob) {
        try {
            console.log('Sending audio to server for analysis...');
            
            // Show loading spinner
            this.loadingSpinner.classList.remove('hidden');
            this.recordingStatus.textContent = 'Analyzing pronunciation...';
            
            // Create FormData for file upload
            const formData = new FormData();
            formData.append('audio', audioBlob, 'recording.wav');
            formData.append('sentence', this.selectedSentence);
            
            // Send to backend (PHP server)
            const response = await fetch('api/pronunciation-check.php', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            console.log('Server response:', data);
            
            // Hide loading spinner
            this.loadingSpinner.classList.add('hidden');
            
            if (!response.ok || data.error) {
                throw new Error(data.error || 'Server error');
            }
            
            // Display results
            this.displayResults(data);
            
        } catch (error) {
            console.error('Error analyzing audio:', error);
            this.loadingSpinner.classList.add('hidden');
            this.showError(`Analysis failed: ${error.message}`);
            this.recordingStatus.textContent = 'Ready to record';
            this.recordingDuration.textContent = '00:00';
        }
    }

    /**
     * Display pronunciation assessment results
     */
    displayResults(data) {
        console.log('Displaying results:', data);
        
        // Extract scores
        const overallScore = Math.round(data.overall_score || 0);
        const accuracyScore = Math.round(data.accuracy_score || 0);
        const fluencyScore = Math.round(data.fluency_score || 0);
        const completenessScore = Math.round(data.completeness_score || 0);
        
        // Update overall score with circular progress
        const scoreCircle = document.getElementById('scoreCircle');
        const scoreNumber = document.getElementById('scoreNumber');
        const circumference = 2 * Math.PI * 45; // radius is 45
        const offset = circumference - (overallScore / 100) * circumference;
        scoreCircle.style.strokeDashoffset = offset;
        scoreNumber.textContent = overallScore;
        
        // Update sub-scores
        document.getElementById('accuracyScore').textContent = accuracyScore + '%';
        document.getElementById('fluencyScore').textContent = fluencyScore + '%';
        document.getElementById('completenessScore').textContent = completenessScore + '%';
        
        // Display word-by-word feedback
        this.displayWordFeedback(data.words || []);
        
        // Display errors if any
        if (data.errors && data.errors.length > 0) {
            this.displayErrors(data.errors);
        } else {
            document.getElementById('errorDetails').classList.add('hidden');
        }
        
        // Show results section
        this.resultsSection.classList.remove('hidden');
        this.recordingStatus.textContent = 'Ready to record';
        this.recordingDuration.textContent = '00:00';
        
        // Scroll to results
        this.resultsSection.scrollIntoView({ behavior: 'smooth' });
    }

    /**
     * Display word-by-word pronunciation feedback
     */
    displayWordFeedback(words) {
        const wordFeedback = document.getElementById('wordFeedback');
        wordFeedback.innerHTML = '';
        
        if (!words || words.length === 0) {
            wordFeedback.innerHTML = '<p style="color: #6b7280;">No word data available</p>';
            return;
        }
        
        words.forEach(word => {
            const accuracy = word.accuracy_score || 0;
            let className = 'word-item';
            
            // Determine color based on accuracy
            if (accuracy >= 80) {
                className += ' accurate';
            } else if (accuracy >= 50) {
                className += ' partial';
            } else {
                className += ' inaccurate';
            }
            
            // Create word element
            const wordEl = document.createElement('div');
            wordEl.className = className;
            wordEl.textContent = word.word || 'unknown';
            
            // Add tooltip with details
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.innerHTML = `
                <strong>Accuracy:</strong> ${accuracy}%<br>
                <strong>Error:</strong> ${word.error_type || 'None'}
            `;
            
            wordEl.appendChild(tooltip);
            wordFeedback.appendChild(wordEl);
        });
    }

    /**
     * Display pronunciation errors
     */
    displayErrors(errors) {
        const errorDetails = document.getElementById('errorDetails');
        const errorList = document.getElementById('errorList');
        
        errorList.innerHTML = '';
        
        errors.forEach(error => {
            const errorItem = document.createElement('div');
            errorItem.className = 'error-item';
            errorItem.innerHTML = `
                <strong>${error.word || 'Unknown'}:</strong> ${error.message || 'Pronunciation error'}
            `;
            errorList.appendChild(errorItem);
        });
        
        errorDetails.classList.remove('hidden');
    }

    /**
     * Display error message to user
     */
    showError(message) {
        console.error('Error:', message);
        this.errorMessage.textContent = message;
        this.errorMessage.classList.remove('hidden');
        this.resultsSection.classList.add('hidden');
    }
}

/**
 * Initialize recorder when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing recorder...');
    new PronunciationRecorder();
});
