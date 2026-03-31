# ESL Pronunciation Assessment Tool

A professional, AI-powered pronunciation assessment tool for English language learners (ESL - English as a Second Language). Built with vanilla JavaScript, PHP, and Azure Cognitive Services.

![PHP](https://img.shields.io/badge/PHP-8%2B-777BB4?style=flat-square&logo=php)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&logo=javascript)
![Azure](https://img.shields.io/badge/Azure-Speech%20Services-0078D4?style=flat-square&logo=microsoft-azure)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## Overview

This tool provides real-time pronunciation assessment for English learners. Users select a sentence, record their voice, and receive instant AI-powered feedback on:

- **Overall Pronunciation Score** (0-100)
- **Accuracy** - How correctly words are pronounced
- **Fluency** - Speech rate and rhythm
- **Completeness** - Whether all words were spoken
- **Word-by-word Analysis** - Color-coded feedback for each word
- **Error Detection** - Specific pronunciation mistakes identified

### Demo

![Pronunciation Assessment Tool Demo](demo.gif)

## Features

- 🎤 **Real-time Audio Recording** - Clean microphone interface with visual feedback
- 📊 **Detailed Pronunciation Analysis** - Phoneme-level assessment from Azure AI
- 🎨 **Color-coded Feedback** - Green (accurate), Orange (partial), Red (needs work)
- 📱 **Fully Responsive** - Works on desktop, tablet, and mobile devices
- ⚡ **Fast Processing** - Instant results after recording
- 🔒 **Secure** - No credentials stored in frontend code
- 📚 **Pre-loaded Sentences** - 5 example sentences for practice
- 🌐 **Professional UI** - Clean, modern design

## Tech Stack

- **Frontend**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **Backend**: PHP 8+
- **API**: Azure Cognitive Services - Speech REST API (Pronunciation Assessment)
- **No Database Required** - Stateless architecture

## Prerequisites

Before you begin, ensure you have:

1. **PHP 8+** installed locally or on a server
2. **cURL** enabled in PHP (usually enabled by default)
3. **Azure Account** with Cognitive Services enabled
4. **Modern Web Browser** with microphone support (Chrome, Firefox, Safari, Edge)

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/esl-pronunciation-tool.git
cd esl-pronunciation-tool
```

### 2. Configure Azure Credentials

Copy the example configuration file:

```bash
cp config/config.example.php config/config.php
```

Edit `config/config.php` and add your Azure credentials:

```php
<?php
return [
    'azure_key' => 'YOUR_AZURE_SUBSCRIPTION_KEY',
    'azure_region' => 'YOUR_AZURE_REGION', // e.g., eastus
    'language' => 'en-US'
];
```

### 3. Get Azure Credentials

1. Go to [Azure Portal](https://portal.azure.com)
2. Create a new **Voice Service** resource (Speech)
3. Copy your **Subscription Key** and **Region**
4. Paste them into `config/config.php`

### 4. Run the Application

Using PHP's built-in server:

```bash
php -S 127.0.0.1:8000
```

Then open your browser to `http://127.0.0.1:8000`

Or deploy to Apache/Nginx with PHP support.

## How It Works

1. **Select a Sentence** - Choose from 5 pre-loaded English sentences
2. **Record Your Voice** - Click the microphone button and speak
3. **Get Instant Feedback** - See your pronunciation score and word-by-word analysis

## Azure Pricing

### Free Tier (F0)
- **5 audio hours per month** - Shared between Standard and Custom
- Includes Speech to Text and Pronunciation Assessment
- Perfect for testing and development

### Pay-as-You-Go (Standard)
- **Speech to Text (Real-time)**: $1.00 per audio hour
- **Pronunciation Assessment (add-on)**: $0.30 per audio hour
- **Total**: ~$1.30 per audio hour

### Commitment Tiers – Standard (Monthly)
For higher volume, Azure offers commitment tiers with better rates:

**Speech to Text (Standard)**
- $1,600 for 2,000 hours → $0.80/hour
- $6,500 for 10,000 hours → $0.65/hour
- $25,000 for 50,000 hours → $0.50/hour

**Pronunciation Assessment (Enhanced add-on)**
- $480 for 2,000 hours → $0.24/hour
- $1,950 for 10,000 hours → $0.20/hour
- $7,500 for 50,000 hours → $0.15/hour

### Commitment Tiers – Connected Container (Monthly)
Slightly lower rates for containerized deployments:

**Speech to Text (Standard)**
- $1,520 for 2,000 hours → $0.76/hour
- $6,175 for 10,000 hours → $0.62/hour
- $23,750 for 50,000 hours → $0.48/hour

### Commitment Tiers – Disconnected Container (Annual)
For on-premises deployments (requires special access):

**Speech to Text (Standard)**
- $74,100/year for 120,000 hours (10,000/month)
- $285,000/year for 600,000 hours (50,000/month)

---

### Cost Estimation Examples

**Using Pay-as-You-Go:**
- 100 assessments (10 seconds each): ~$0.36
- 1,000 assessments: ~$3.60
- 10,000 assessments: ~$36

**Using Commitment Tier (2,000 hours/month):**
- Speech to Text: $1,600/month
- Pronunciation Assessment: $480/month
- **Total: $2,080/month** (includes 2,000 hours)

---

### Getting Started with Azure Pricing

1. **Start with Free Tier** - Test the tool with 5 hours/month at no cost
2. **Scale with Pay-as-You-Go** - If usage is under 100 hours/month, pay-as-you-go is most economical
3. **Consider Commitment Tiers** - If you expect consistent high volume (>100 hours/month), commitment tiers offer 30-50% savings
4. **Monitor Usage** - Use Azure Portal to track speech service usage and costs

For more details, see [Azure Speech Services Pricing](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/)

## Project Structure

```
esl-pronunciation-tool/
├── index.html                 # Main UI
├── css/
│   └── styles.css            # Styling
├── js/
│   └── recorder.js           # Frontend logic
├── api/
│   └── pronunciation-check.php # Backend API
├── config/
│   ├── config.example.php    # Configuration template
│   └── config.php            # Credentials (in .gitignore)
├── .gitignore                # Git ignore rules
└── README.md                 # This file
```

## Code Quality

- ✅ Well-commented functions explaining purpose and usage
- ✅ PHP: try/catch error handling for all API calls
- ✅ JavaScript: async/await pattern, no callbacks
- ✅ CSS: clean variables for colors, mobile-responsive
- ✅ No hardcoded credentials in code
- ✅ Console logging for debugging

## Security

- Azure credentials are stored in `config/config.php` (excluded from Git)
- No sensitive data is logged or exposed in the frontend
- SSL verification disabled for development (enable in production)

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

## License

MIT License - see LICENSE file for details

## Support

For issues or questions:
1. Check the [Azure Speech Services Documentation](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/)
2. Review the code comments in `api/pronunciation-check.php`
3. Check browser console for debugging information

## Disclaimer

This tool is for educational purposes. Results are based on AI analysis and should be used as a learning aid, not as a replacement for professional language instruction.

Powered by **Azure Cognitive Services**
