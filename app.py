import os
import re
import time
import urllib.request
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

# In-memory cache for release notes
cache = {
    "data": None,
    "last_fetched": 0
}
CACHE_DURATION = 600  # 10 minutes cache duration

class MLStripper(HTMLParser):
    def __init__(self):
        super().__init__()
        self.reset()
        self.strict = False
        self.convert_charrefs = True
        self.text = []
    def handle_data(self, d):
        self.text.append(d)
    def get_data(self):
        return ''.join(self.text)

def strip_tags(html):
    try:
        s = MLStripper()
        s.feed(html)
        return s.get_data()
    except Exception:
        # Fallback if parser fails
        return re.sub(r'<[^>]*>', '', html)

def clean_whitespace(text):
    # Standardize spaces and newlines
    return re.sub(r'\s+', ' ', text).strip()

def fetch_and_parse_feed():
    req = urllib.request.Request(
        FEED_URL, 
        headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) BQReleaseNotesReader/1.0'}
    )
    with urllib.request.urlopen(req, timeout=15) as response:
        xml_data = response.read()
    
    root = ET.fromstring(xml_data)
    ns = {'atom': 'http://www.w3.org/2005/Atom'}
    
    entries = []
    for entry in root.findall('atom:entry', ns):
        title = entry.find('atom:title', ns).text  # Date, e.g., "June 17, 2026"
        updated = entry.find('atom:updated', ns).text
        
        link_elem = entry.find('atom:link', ns)
        link = link_elem.attrib.get('href') if link_elem is not None else ""
        
        content_elem = entry.find('atom:content', ns)
        content_html = content_elem.text if content_elem is not None else ""
        
        # Split content_html by <h3> tags
        parts = re.split(r'<h3>(.*?)</h3>', content_html)
        
        individual_updates = []
        if len(parts) > 1:
            for i in range(1, len(parts), 2):
                update_type = parts[i].strip()
                update_html = parts[i+1].strip() if i+1 < len(parts) else ""
                
                # Make links target="_blank" inside the HTML snippet
                update_html_processed = re.sub(r'<a href=', '<a target="_blank" rel="noopener" href=', update_html)
                
                plain_text = clean_whitespace(strip_tags(update_html))
                
                individual_updates.append({
                    "type": update_type,
                    "html": update_html_processed,
                    "text": plain_text
                })
        else:
            # Fallback if no <h3> split found
            update_html_processed = re.sub(r'<a href=', '<a target="_blank" rel="noopener" href=', content_html)
            plain_text = clean_whitespace(strip_tags(content_html))
            individual_updates.append({
                "type": "Update",
                "html": update_html_processed,
                "text": plain_text
            })
            
        entries.append({
            "date": title,
            "updated": updated,
            "link": link,
            "updates": individual_updates
        })
        
    return entries

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/releases')
def get_releases():
    force_refresh = request.args.get('refresh', 'false').lower() == 'true'
    now = time.time()
    
    if force_refresh or not cache["data"] or (now - cache["last_fetched"] > CACHE_DURATION):
        try:
            cache["data"] = fetch_and_parse_feed()
            cache["last_fetched"] = now
            return jsonify({
                "success": True,
                "source": "network",
                "last_updated": time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(cache["last_fetched"])),
                "data": cache["data"]
            })
        except Exception as e:
            # If network fetch fails, fall back to cache if available
            if cache["data"]:
                return jsonify({
                    "success": True,
                    "source": "cache_fallback",
                    "error": str(e),
                    "last_updated": time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(cache["last_fetched"])),
                    "data": cache["data"]
                })
            else:
                return jsonify({
                    "success": False,
                    "error": f"Failed to fetch feed: {str(e)}"
                }), 500
    
    return jsonify({
        "success": True,
        "source": "cache",
        "last_updated": time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(cache["last_fetched"])),
        "data": cache["data"]
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
