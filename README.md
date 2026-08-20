# 🚀 BQ Release Pulse

**BigQuery Live Release Notes Dashboard**

A sleek, real-time monitoring dashboard for Google Cloud BigQuery release notes with advanced filtering, search capabilities, and integrated Twitter/X sharing functionality.

![Status Badge](https://img.shields.io/badge/Status-Active-brightgreen?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)
![Python](https://img.shields.io/badge/Python-3.8+-orange?style=flat-square)
![Flask](https://img.shields.io/badge/Flask-3.0+-blue?style=flat-square)

---

## 🎯 Overview

**BQ Release Pulse** is an elegant web application that continuously monitors and displays the latest BigQuery release notes, features, announcements, deprecations, and fixes. With an intuitive interface and powerful filtering system, developers and data engineers can stay informed about BigQuery updates in real-time.

### ✨ Key Features

- 🔄 **Real-time Feed Monitoring** — Fetches latest BigQuery release notes from Google Cloud's official RSS feed
- 🎨 **Modern Dark UI** — Sleek gradient-based interface with glowing accents and smooth animations
- 🔍 **Advanced Search** — Search across all releases by keywords, component names, or update types
- 🏷️ **Type-based Filtering** — Filter by Features, Announcements, Fixes, Deprecations, or view all updates
- 📊 **Stats Dashboard** — Quick overview of total days, features, announcements, and last check timestamp
- 📱 **Responsive Design** — Optimized for desktop, tablet, and mobile devices
- 👁️ **Dual View Modes** — Toggle between grouped (by date) or flat list view
- 🐦 **Twitter/X Integration** — Compose and share release updates directly to X with three style templates:
  - ⚡ Direct Style
  - 🚀 Excited Style
  - 📰 News Style
- 💾 **Caching Strategy** — Intelligent 10-minute cache with network fallback for offline reliability
- 📋 **Copy to Clipboard** — Quick-copy release text for easy sharing
- 🎯 **Loading States** — Beautiful skeleton loaders and error handling

---

## 🛠️ Tech Stack

| Layer | Technology | Usage |
|-------|-----------|-------|
| **Backend** | Python 3 | Server runtime |
| **Framework** | Flask | Web application framework |
| **Frontend** | Vanilla JavaScript (ES6+) | Dynamic interactions & rendering |
| **Styling** | CSS3 | Modern design with gradients & animations |
| **Markup** | HTML5 | Semantic structure |
| **Data Source** | Google Cloud RSS Feed | Live BigQuery release notes |

**Language Composition:**
- CSS: 37.2%
- JavaScript: 34.8%
- HTML: 21.5%
- Python: 6.5%

---

## 📦 Installation

### Prerequisites
- **Python** 3.8 or higher
- **pip** (Python package manager)
- A modern web browser

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/Sulemanmalik1/antigravity-event-talks-app.git
   cd antigravity-event-talks-app
   ```

2. **Create a virtual environment** (recommended)
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the application**
   ```bash
   python app.py
   ```

5. **Access the dashboard**
   - Open your browser and navigate to: `http://localhost:5000`
   - The application will automatically fetch the latest BigQuery release notes

---

## 🚀 Usage

### Main Interface

**Header Section:**
- Logo and title with live status indicator
- Refresh button to force-sync the latest feed
- Real-time status label (Feed Cached, Feed Updated, Offline)

**Stats Dashboard:**
- Total Days: Number of release note entries
- Features: Count of all feature updates
- Announcements: Count of announcement entries
- Last Checked: Timestamp of last successful feed sync

**Search & Filters:**
- **Search Box**: Type keywords to search across all releases
- **Type Filter Chips**: Select by update category (All, Features, Announcements, Fixes, Deprecations)
- **View Toggle**: Switch between grouped and flat list layouts

**Release Cards:**
- Type badge with color coding
- Update content with HTML rendering
- Date reference
- Tweet composer button
- Copy-to-clipboard action

### Composing Tweets

1. Click the **Tweet button** (🐦) on any release card
2. Choose a template style:
   - **⚡ Direct**: Concise and informative format
   - **🚀 Excited**: Enthusiastic announcement style
   - **📰 News**: Formal news reporting style
3. Edit the tweet text in the composer (280 character limit)
4. Click **"Post to X"** to open Twitter's web intent composer
5. Share directly from Twitter

### Viewing Updates

- **Grouped View** (Default): Releases organized by date with section headers
- **Flat View**: All updates displayed as individual cards in chronological order

---

## 📁 Project Structure

```
antigravity-event-talks-app/
├── app.py                      # Flask backend & API
├── requirements.txt            # Python dependencies
├── templates/
│   └── index.html             # Main HTML template
├── static/
│   ├── css/
│   │   └── style.css          # Complete design system (28KB)
│   └── js/
│       └── app.js             # Frontend logic (26KB)
└── README.md                  # Documentation
```

---

## 🔧 API Endpoints

### `GET /`
Returns the main dashboard page.

**Response:** HTML page

---

### `GET /api/releases`
Fetches BigQuery release notes with caching.

**Query Parameters:**
- `refresh` (optional): `true` to force-refresh from source, `false` to use cache

**Response:**
```json
{
  "success": true,
  "source": "network|cache|cache_fallback",
  "last_updated": "2026-06-18 14:00:57",
  "data": [
    {
      "date": "June 17, 2026",
      "updated": "2026-06-17T12:34:56Z",
      "link": "https://cloud.google.com/...",
      "updates": [
        {
          "type": "Feature|Announcement|Fix|Deprecation|Update",
          "html": "<p>Update description with HTML...</p>",
          "text": "Plain text version"
        }
      ]
    }
  ]
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Failed to fetch feed: [error message]"
}
```

---

## 🎨 Design Features

### Color Palette
- **Primary Accent**: Cyan (`#00f2fe`) with gradient to blue (`#4facfe`)
- **Text**: Light gray (`#f3f4f6`) on dark background (`#0a0f1d`)
- **Update Types**:
  - Feature: Emerald (`#10b981`)
  - Announcement: Indigo (`#6366f1`)
  - Fix: Cyan (`#06b6d4`)
  - Deprecation: Amber (`#f59e0b`)

### Typography
- **Headings**: 'Outfit' font family (modern, geometric)
- **Body**: 'Inter' font family (clean, readable)
- **Code**: 'Fira Code' font family (monospace)

### Effects
- Glassmorphism with backdrop blur
- Smooth hover animations (translateY)
- Glowing shadows on primary elements
- Skeleton loading animations
- Responsive grid layouts

---

## 🔄 How It Works

1. **Feed Fetching**: Backend periodically fetches Google Cloud BigQuery RSS feed
2. **HTML Parsing**: Extracts and structures update information
3. **Caching**: Stores results in-memory with 10-minute TTL
4. **Fallback**: If network fails, serves cached data to maintain reliability
5. **Frontend Rendering**: JavaScript dynamically renders filtered/searched results
6. **Real-time Interactions**: Filters, search, view toggles update instantly

---

## 💾 Caching Strategy

- **Duration**: 10 minutes (600 seconds)
- **Strategy**: In-memory cache with automatic TTL expiration
- **Fallback**: If network fetch fails but cache exists, serves cached data
- **Manual Refresh**: User can force-refresh via the refresh button

---

## 🌐 Browser Compatibility

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

---

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📋 Future Enhancements

- [ ] User preferences and saved filters
- [ ] Email notifications for specific update types
- [ ] Dark/Light theme toggle
- [ ] Release notes comparison timeline
- [ ] Advanced analytics & statistics
- [ ] Multi-language support
- [ ] Browser extension version
- [ ] Slack/Discord integration

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

**Suleman Malik**
- GitHub: [@Sulemanmalik1](https://github.com/Sulemanmalik1)

---

## 🙏 Acknowledgments

- Data Source: [Google Cloud BigQuery Official Release Notes](https://cloud.google.com/bigquery/docs/release-notes)
- Design Inspiration: Modern SaaS dashboards
- Built with ❤️ for the BigQuery community

---

## 📧 Support

For issues, feature requests, or questions:
- Open an [Issue](https://github.com/Sulemanmalik1/antigravity-event-talks-app/issues)
- Check existing [Discussions](https://github.com/Sulemanmalik1/antigravity-event-talks-app/discussions)

---

<div align="center">

**[⬆ back to top](#-bq-release-pulse)**

Made with 💙 by developers, for developers.

</div>
