# **KindMind - One Thought Per Day**

## **Table of Contents**
1. [Overview](#overview)
2. [Features](#features)
3. [Installation](#installation)
4. [Usage](#usage)
5. [Webhook Integration](#webhook-integration)
6. [Project Structure](#project-structure)
7. [Configuration](#configuration)
8. [Development](#development)
9. [License](#license)

## **Overview** 🌟

KindMind is a simple, elegant web application that allows users to capture one thought per day. It's designed to be a gentle, focused space for daily reflection without the overwhelm of traditional journaling.

The app sends user thoughts and selected moods to a configurable webhook endpoint and displays only the `output` field from the response, creating a clean, focused interaction.

## **Features** ✨

- **One Thought Per Day**: Simple, focused daily reflection
- **Mood Selection**: 6 mood options with visual feedback
- **Webhook Integration**: Sends data to your n8n/webhook endpoint
- **Clean Response Display**: Shows only the `output` field from webhook responses
- **Local Storage**: Responses persist in your browser
- **Responsive Design**: Works on desktop and mobile
- **No Backend Required**: Runs entirely in the browser

## **Installation** 🚀

### **Option 1: Simple File Hosting**
1. Download the three files:
   - `index.html`
   - `style.css`
   - `script.js`

2. Place them in the same directory on your web server

3. Open `index.html` in a web browser

### **Option 2: Local Development**
1. Clone or download the project files
2. Open the project folder in your code editor
3. Use a local server (like VS Code's Live Server) to run the app

## **Usage** 📝

### **For Users:**
1. Visit the KindMind website
2. Write your thought for the day in the text area
3. Select how you're feeling using the mood buttons
4. Click "Save Today's Thought"
5. View the webhook response in the "Previous Responses" section

### **For Developers/Administrators:**
1. Set up your webhook endpoint
2. Configure the webhook URL in the JavaScript file
3. Ensure your webhook returns JSON with an `output` field

## **Webhook Integration** 🔗

### **Data Sent to Webhook**
When a user submits a thought, the app sends a POST request with:

```json
{
  "thought": "User's thought text",
  "mood": "happy|calm|anxious|sad|excited|tired",
  "mood_emoji": "😊|😌|😰|😢|🤩|😴",
  "mood_display": "Happy|Calm|Anxious|Sad|Excited|Tired",
  "date": "ISO date string",
  "timestamp": 1234567890,
  "source": "KindMind Web App",
  "userAgent": "Browser user agent",
  "userId": "anonymous_user_id"
}
```

### **Expected Webhook Response**
Your webhook should return JSON with an `output` field:

```json
{
  "output": "Your thoughtful response here"
}
```

Or nested:
```json
{
  "data": {
    "output": "Your thoughtful response here"
  }
}
```

### **Configuration**
Edit the `WEBHOOK_URL` in `script.js`:

```javascript
const WEBHOOK_URL = 'https://your-webhook-endpoint.com/webhook';
```

## **Project Structure** 📁

```
kindmind/
│
├── index.html          # Main HTML structure
├── style.css          # CSS styles and layout
├── script.js          # JavaScript functionality
├── README.md          # This documentation
└── LICENSE           # MIT License file
```

## **Configuration** ⚙️

### **Changing the Webhook URL**
1. Open `script.js`
2. Find the `WEBHOOK_URL` constant near the top
3. Replace with your webhook endpoint

### **Customizing Styles**
1. Open `style.css`
2. Modify the CSS variables at the top for colors:
   - Primary gradient: `#667eea` to `#764ba2`
   - Background colors
   - Font sizes and spacing

### **Adjusting Features**
- **Character limit**: Change `maxlength="280"` in HTML and validation in JS
- **Response limit**: Modify the `20` in `if (responses.length > 20)` in JS
- **Default mood**: Change `selectedMood = 'calm'` in JS

## **Development** 🛠️

### **Prerequisites**
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Text editor or IDE
- Local web server for development

### **Local Development Setup**
1. Install a local server:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js with http-server
   npm install -g http-server
   http-server
   ```

2. Open `http://localhost:8000` in your browser

### **Testing Webhook Integration**
1. Use a webhook testing service like:
   - [webhook.site](https://webhook.site)
   - [requestbin.com](https://requestbin.com)
   - [Postman Webhook Testing](https://learning.postman.com/docs/sending-requests/webhooks/)

2. Update the `WEBHOOK_URL` to your test endpoint

3. Test the full flow from submission to response display

## **Browser Compatibility** 🌐

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- iOS Safari 12+
- Chrome for Android 60+

## **Privacy & Data** 🔒

- All data is stored locally in the browser's localStorage
- No data is sent to external servers except the configured webhook
- Anonymous user IDs are generated and stored locally
- Users can clear all local data with the "Clear All Responses" button

## **Contributing** 🤝

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### **Code Style**
- Use consistent indentation (2 spaces)
- Add comments for complex logic
- Follow existing naming conventions
- Test on mobile and desktop

## **Troubleshooting** 🔧

### **Common Issues**

1. **Webhook not responding**
   - Check the URL in `script.js`
   - Verify CORS headers on your webhook server
   - Check browser console for errors

2. **Responses not displaying**
   - Ensure webhook returns JSON with `output` field
   - Check localStorage for saved responses
   - Verify JavaScript is enabled in browser

3. **Layout issues on mobile**
   - Clear browser cache
   - Test in different browsers
   - Check CSS media queries

### **Debugging**
- Open browser Developer Tools (F12)
- Check Console for JavaScript errors
- Monitor Network tab for webhook requests
- Inspect Application > Local Storage for saved data

## **Future Enhancements** 🚀

Planned features:
- [ ] Export responses as JSON/PDF
- [ ] Mood statistics over time
- [ ] Dark/light theme toggle
- [ ] Voice-to-text input
- [ ] Offline mode with sync
- [ ] Multiple language support

## **Acknowledgments** 🙏

- Font Awesome for icons
- Google Fonts for Inter typeface
- All contributors and testers

## **Support** 💬

For issues, questions, or suggestions:
1. Check the [Issues](../../issues) page
2. Review the troubleshooting guide above
3. Create a new issue with detailed information

---

# **MIT License**

```text
MIT License

Copyright (c) 2024 KindMind

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

**Made with ❤️ for mindful reflection**

*Remember: One thought per day keeps overwhelm away.*
