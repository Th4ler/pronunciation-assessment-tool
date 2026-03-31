<?php
/**
 * ESL Pronunciation Tool - Configuration
 * 
 * IMPORTANT: Copy this file to config.php and add your Azure credentials.
 * Never commit config.php to version control.
 */

return [
    // Azure Cognitive Services credentials
    // Get these from: https://portal.azure.com
    'azure_key' => 'YOUR_AZURE_SUBSCRIPTION_KEY',
    
    // Azure region (e.g., 'eastus', 'westus', 'centralus')
    // Must match the region where you created your Speech resource
    'azure_region' => 'YOUR_AZURE_REGION',
    
    // Language code for pronunciation assessment
    // Supported: en-US, en-GB, en-AU, en-IN, etc.
    'language' => 'en-US'
];
?>
