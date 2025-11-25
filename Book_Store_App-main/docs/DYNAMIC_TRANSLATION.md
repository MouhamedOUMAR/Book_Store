# 🌍 Dynamic Translation System

## Overview

The Ktabek Book Store App now features a comprehensive dynamic translation system that provides real-time translation capabilities using multiple AI-powered translation providers. This system allows users to experience the application in their preferred language with automatic content translation.

## 🚀 Features

### Core Translation Features
- **Real-time Translation**: Instant translation of content as users switch languages
- **Multiple Providers**: Support for Google Translate, DeepL, LibreTranslate, Azure Translator, and AWS Translate
- **Intelligent Caching**: Efficient caching system to improve performance and reduce API calls
- **Fallback System**: Automatic fallback to secondary providers if primary fails
- **Context-Aware**: Different translation contexts for better accuracy (headings, content, buttons, etc.)
- **Batch Translation**: Efficient translation of multiple texts simultaneously

### User Experience Features
- **Seamless Language Switching**: Instant language changes with smooth transitions
- **Translation Status Indicators**: Visual feedback during translation processes
- **Confidence Scores**: Optional display of translation confidence levels
- **Original Text Display**: Option to show original text alongside translations
- **Offline Fallback**: Graceful degradation when translation services are unavailable

## 🔧 Configuration

### Environment Variables

Create a `.env` file with the following configuration:

```env
# Primary translation provider (google, deepl, libre, azure, aws)
VITE_TRANSLATION_PROVIDER=libre

# Fallback provider
VITE_TRANSLATION_FALLBACK_PROVIDER=libre

# LibreTranslate (Free option)
VITE_TRANSLATION_API_URL=https://libretranslate.de
VITE_TRANSLATION_API_KEY=optional_api_key

# Google Translate (Premium)
VITE_GOOGLE_TRANSLATE_API_KEY=your_google_api_key

# DeepL (Premium)
VITE_DEEPL_API_KEY=your_deepl_api_key

# Azure Translator (Premium)
VITE_AZURE_TRANSLATE_API_KEY=your_azure_api_key
VITE_AZURE_TRANSLATE_REGION=your_region

# AWS Translate (Premium)
VITE_AWS_ACCESS_KEY=your_aws_access_key
VITE_AWS_SECRET_KEY=your_aws_secret_key
VITE_AWS_REGION=us-east-1

# Cache settings
VITE_TRANSLATION_CACHE_ENABLED=true
VITE_TRANSLATION_CACHE_EXPIRY=86400000

# Retry settings
VITE_TRANSLATION_RETRY_ATTEMPTS=3
VITE_TRANSLATION_RETRY_DELAY=1000
```

### Translation Providers

#### 1. LibreTranslate (Free)
- **Cost**: Free with rate limits
- **Setup**: No API key required for basic usage
- **Quality**: Good for general content
- **Languages**: 30+ languages

#### 2. Google Translate (Premium)
- **Cost**: Pay per character
- **Setup**: Requires Google Cloud API key
- **Quality**: Excellent for most languages
- **Languages**: 100+ languages

#### 3. DeepL (Premium)
- **Cost**: Subscription-based
- **Setup**: Requires DeepL API key
- **Quality**: Highest quality for supported languages
- **Languages**: 30+ languages (limited but high quality)

#### 4. Azure Translator (Premium)
- **Cost**: Pay per character
- **Setup**: Requires Azure Cognitive Services key
- **Quality**: Excellent with good customization options
- **Languages**: 90+ languages

#### 5. AWS Translate (Premium)
- **Cost**: Pay per character
- **Setup**: Requires AWS credentials
- **Quality**: Good with AWS ecosystem integration
- **Languages**: 75+ languages

## 📚 Usage

### Basic Translation Components

```tsx
import { 
  DynamicTranslation, 
  TranslatedHeading, 
  TranslatedParagraph,
  TranslatedButton 
} from '../components/DynamicTranslation'

// Basic translation
<DynamicTranslation>Hello, World!</DynamicTranslation>

// Specialized components
<TranslatedHeading level={1}>Page Title</TranslatedHeading>
<TranslatedParagraph>This is a paragraph that will be translated.</TranslatedParagraph>
<TranslatedButton>Click Me</TranslatedButton>
```

### Advanced Usage

```tsx
// With custom context and options
<DynamicTranslation 
  context="navigation"
  preserveFormatting={true}
  showOriginal={true}
  showConfidence={true}
  debounceMs={500}
>
  Complex content with formatting
</DynamicTranslation>

// Batch translation for lists
<BatchTranslation
  items={['Item 1', 'Item 2', 'Item 3']}
  context="menu"
  renderItem={(original, index, translated) => (
    <li key={index}>{translated}</li>
  )}
/>
```

### Using the Translation Hook

```tsx
import { useDynamicTranslation } from '../hooks/useDynamicTranslation'

function MyComponent() {
  const { translate, translateBatch, isLoading, error } = useDynamicTranslation()

  const handleTranslate = async () => {
    const result = await translate('Hello, World!', {
      context: 'greeting',
      preserveFormatting: true
    })
    console.log('Translated:', result)
  }

  const handleBatchTranslate = async () => {
    const results = await translateBatch([
      'First text',
      'Second text',
      'Third text'
    ])
    console.log('Batch results:', results)
  }

  return (
    <div>
      <button onClick={handleTranslate} disabled={isLoading}>
        Translate
      </button>
      <button onClick={handleBatchTranslate} disabled={isLoading}>
        Batch Translate
      </button>
      {error && <p>Error: {error}</p>}
    </div>
  )
}
```

## 🎛️ Translation Settings

Users can configure their translation preferences through the Translation Settings component:

- **Language Selection**: Choose from 50+ supported languages
- **Auto Translate**: Enable/disable automatic translation
- **Show Original**: Display original text alongside translations
- **Show Confidence**: Display translation confidence scores
- **Translation Provider**: Select preferred translation service
- **Cache Management**: Clear translation cache

## 🔄 Caching System

The translation system includes an intelligent caching mechanism:

- **Local Storage**: Translations cached in browser localStorage
- **Expiry Management**: Automatic cleanup of expired cache entries
- **Cache Keys**: Unique keys based on text, language, and context
- **Performance**: Significantly reduces API calls and improves response times

## 🚨 Error Handling

The system includes comprehensive error handling:

- **Provider Fallback**: Automatic fallback to secondary providers
- **Retry Logic**: Configurable retry attempts with exponential backoff
- **Graceful Degradation**: Returns original text if all providers fail
- **User Feedback**: Clear error messages and loading indicators

## 🧪 Testing

Dynamic translation is now applied throughout the entire application:

- **Home Page**: Hero sections, category names, book descriptions, and call-to-action buttons
- **Books Page**: Search interface, book cards, and navigation elements
- **Categories Page**: Category listings, descriptions, and statistics
- **Header & Footer**: Navigation links, buttons, and informational text
- **Components**: Search autocomplete, book cards, and interactive elements

Simply change the language using the language switcher in the header to see real-time translation in action!

## 🔒 Security Considerations

- **API Keys**: Store API keys securely in environment variables
- **Rate Limiting**: Implement rate limiting to prevent abuse
- **Input Validation**: Sanitize user input before translation
- **CORS**: Configure proper CORS settings for production

## 📈 Performance Optimization

- **Debouncing**: Configurable debounce delays to reduce API calls
- **Caching**: Intelligent caching reduces redundant translations
- **Batch Processing**: Efficient batch translation for multiple texts
- **Lazy Loading**: Components only translate when needed

## 🌐 Supported Languages

The system supports 50+ languages including:
- English (en)
- Spanish (es)
- French (fr)
- German (de)
- Italian (it)
- Portuguese (pt)
- Russian (ru)
- Chinese (zh)
- Japanese (ja)
- Korean (ko)
- Arabic (ar)
- Hindi (hi)
- And many more...

## 🚀 Getting Started

1. **Install Dependencies**: All translation dependencies are included
2. **Configure Environment**: Set up your `.env` file with API keys (LibreTranslate works out of the box)
3. **Choose Provider**: Select your preferred translation provider in settings
4. **Test Translation**: Change language in the header to see real-time translation
5. **Customize**: Add more `DynamicTranslation` components as needed

## 📞 Support

For issues or questions about the translation system:
- Check the Translation Demo page for examples
- Review the console for error messages
- Verify API key configuration
- Test with different providers

The dynamic translation system provides a powerful, flexible, and user-friendly way to make your application accessible to a global audience!
