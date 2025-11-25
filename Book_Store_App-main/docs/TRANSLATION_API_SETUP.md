# 🌍 Translation API Setup Guide

## Quick Start (Mock Translation)

The app is now configured to work with **mock translations** out of the box! Simply change the language in the header to see translations in action.

## Setting Up Your Own Translation API

### Option 1: Google Translate API (Recommended)

1. **Get API Key**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Enable the "Cloud Translation API"
   - Create an API key

2. **Configure in .env**:
   ```env
   VITE_TRANSLATION_API_URL=https://translation.googleapis.com/language/translate/v2
   VITE_TRANSLATION_API_KEY=your_google_api_key_here
   ```

3. **API Request Format**:
   The app sends:
   ```json
   {
     "q": "text to translate",
     "source": "auto",
     "target": "es",
     "key": "your_api_key"
   }
   ```

### Option 2: LibreTranslate (Free)

1. **Use Public Instance** (rate limited):
   ```env
   VITE_TRANSLATION_API_URL=https://libretranslate.de/translate
   VITE_TRANSLATION_API_KEY=
   ```

2. **Or Self-Host**:
   - Follow [LibreTranslate installation guide](https://github.com/LibreTranslate/LibreTranslate)
   - Use your own URL

3. **API Request Format**:
   ```json
   {
     "q": "text to translate",
     "source": "auto",
     "target": "es"
   }
   ```

### Option 3: Custom Translation API

If you have your own translation API, configure it like this:

1. **Set Environment Variables**:
   ```env
   VITE_TRANSLATION_API_URL=https://your-api.com/translate
   VITE_TRANSLATION_API_KEY=your_api_key
   ```

2. **API Requirements**:
   Your API should:
   - Accept POST requests
   - Accept JSON body with text and target language
   - Return JSON with translated text

3. **Supported Request Formats**:
   The app sends multiple formats to be compatible with different APIs:
   ```json
   {
     "text": "text to translate",
     "target": "es",
     "source": "auto",
     "q": "text to translate",
     "target_lang": "es",
     "source_lang": "auto",
     "to": "es",
     "from": "auto"
   }
   ```

4. **Supported Response Formats**:
   Your API can return any of these formats:
   ```json
   // Format 1
   { "translatedText": "texto traducido" }
   
   // Format 2
   { "translated_text": "texto traducido" }
   
   // Format 3
   { "translation": "texto traducido" }
   
   // Format 4
   { "result": "texto traducido" }
   
   // Format 5
   { "data": { "translation": "texto traducido" } }
   
   // Format 6 (array)
   ["texto traducido"]
   ```

### Option 4: Azure Translator

1. **Get API Key**:
   - Go to [Azure Portal](https://portal.azure.com/)
   - Create a "Translator" resource
   - Get your API key and region

2. **Configure**:
   ```env
   VITE_TRANSLATION_API_URL=https://api.cognitive.microsofttranslator.com/translate?api-version=3.0
   VITE_TRANSLATION_API_KEY=your_azure_key
   ```

### Option 5: AWS Translate

1. **Get Credentials**:
   - Set up AWS account and IAM user
   - Get access key and secret key

2. **Configure**:
   ```env
   VITE_TRANSLATION_API_URL=https://translate.your-region.amazonaws.com/
   VITE_TRANSLATION_API_KEY=your_aws_access_key
   ```

## Testing Your API

1. **Enable Translation**:
   ```env
   VITE_ENABLE_DYNAMIC_TRANSLATION=true
   ```

2. **Test in Browser**:
   - Open the app
   - Change language in the header
   - Check browser console for any errors
   - Verify text is being translated

3. **Debug Mode**:
   Open browser console to see translation logs and any errors.

## Common Issues & Solutions

### Issue: "Translation not working"
- **Check**: Browser console for errors
- **Solution**: Verify API URL and key are correct

### Issue: "CORS errors"
- **Problem**: API doesn't allow browser requests
- **Solution**: Use a CORS proxy or server-side translation

### Issue: "Rate limiting"
- **Problem**: Too many requests to free APIs
- **Solution**: Implement request throttling or upgrade to paid plan

### Issue: "Wrong response format"
- **Problem**: API returns unexpected format
- **Solution**: Check API documentation and adjust response parsing

## API Examples

### Example 1: Simple Translation API
```javascript
// Your API endpoint: POST /translate
{
  "text": "Hello World",
  "from": "en",
  "to": "es"
}

// Expected response:
{
  "translatedText": "Hola Mundo"
}
```

### Example 2: Batch Translation API
```javascript
// Your API endpoint: POST /translate/batch
{
  "texts": ["Hello", "World"],
  "from": "en", 
  "to": "es"
}

// Expected response:
{
  "translations": ["Hola", "Mundo"]
}
```

## Security Notes

- **Never expose API keys** in client-side code for production
- **Use environment variables** for API keys
- **Consider rate limiting** to prevent abuse
- **Use HTTPS** for all API communications

## Need Help?

1. **Check browser console** for error messages
2. **Test your API** with a tool like Postman first
3. **Verify environment variables** are loaded correctly
4. **Check network tab** to see actual API requests

The translation system is designed to be flexible and work with most translation APIs. If you have a specific API you'd like to use, just follow the format above and it should work!
