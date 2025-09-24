# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a modern Todo List application built with vanilla HTML5, CSS3, and JavaScript ES6+. It's a single-page application that runs entirely in the browser with no server-side requirements.

## Development Commands

**Running the application:**
```bash
# Simply open the HTML file in a browser
open index.html
# Or serve with a local server (optional)
python -m http.server 8000
```

**Testing:**
- Manual testing in browser using developer tools
- No automated test framework currently configured

**Building:**
- No build process required - static files ready for deployment

## Architecture

### Core Structure
- **Single File Architecture**: Three main files - `index.html`, `style.css`, `script.js`
- **Class-Based Organization**: Main logic encapsulated in `TodoApp` class in `script.js`
- **Event-Driven Pattern**: Comprehensive event handling with delegation for performance
- **Local Storage Persistence**: All data saved to browser's localStorage

### Key Components

**TodoApp Class (script.js:15)**:
- Central state management for tasks, filters, and sorting
- Methods: `addTask()`, `toggleTask()`, `editTask()`, `deleteTask()`, `render()`
- State: `tasks[]`, `currentFilter`, `currentSort`, `selectedTasks`

**Task Data Structure**:
```javascript
{
    id: Date.now(),
    text: string,
    priority: 'high'|'medium'|'low',
    dueDate: string|null,
    completed: boolean,
    createdAt: string,
    selected: boolean
}
```

### Feature Architecture

**Filtering System**: Support for 'all', 'pending', 'completed', 'high-priority', 'overdue', 'today' filters
**Sorting Options**: 'newest', 'oldest', 'priority', 'due-date', 'alphabetical'
**Theme System**: Dark/light mode toggle with CSS custom properties
**Responsive Design**: Mobile-first approach with breakpoints at 768px and 480px

## Development Workflow

**Code Organization:**
- Keep `TodoApp` class methods focused and single-purpose
- Use event delegation for dynamic content (task list items)
- Maintain separation between data logic and UI rendering
- Follow existing CSS custom properties pattern for consistent theming

**Testing Approach:**
- Test in multiple browsers (Chrome, Firefox, Safari, Edge)
- Verify responsive behavior at different screen sizes
- Test local storage persistence (refresh page after operations)
- Verify keyboard navigation (Enter, Escape keys)

**Performance Considerations:**
- Event delegation used for task list to minimize event listeners
- Efficient DOM updates through centralized `render()` method
- CSS transforms and opacity for smooth animations
- Touch-optimized interactions for mobile devices

## Dependencies

**External CDNs:**
- Google Fonts (Inter font)
- Font Awesome 6.4.0 (icons)

**No Node.js/npm dependencies** - pure client-side application

## Browser Support

- Chrome 60+, Firefox 55+, Safari 12+, Edge 79+
- Mobile browsers supported
- Works offline after initial load (CDN resources cached)

## Key Implementation Details

**Local Storage**: All task data persists across sessions
**Date Handling**: Intelligent due date status (overdue, today, upcoming)
**Bulk Operations**: Multi-select functionality with visual feedback
**Accessibility**: Semantic HTML5 structure with keyboard navigation
**Animation System**: CSS transitions for smooth user interactions