import os
import re

html_files = [
    'dashboard.html', 'materials.html', 'chat.html', 'summaries.html', 
    'quiz.html', 'flashcards.html', 'planner.html', 'progress.html', 'settings.html'
]

for file in html_files:
    if not os.path.exists(file): continue
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Remove sidebar
    content = re.sub(r'<aside class="sidebar">.*?</aside>', '', content, flags=re.DOTALL)
    
    # Remove header
    content = re.sub(r'<header class="main-header">.*?</header>', '', content, flags=re.DOTALL)
    
    # Add components.js before closing body if not present
    if 'js/components.js' not in content:
        content = content.replace('</body>', '  <script src="js/components.js"></script>\n</body>')
        
    with open(file, 'w', encoding='utf-8') as f:
        f.write(content)
print('Done injecting components.js and stripping duplicates.')
