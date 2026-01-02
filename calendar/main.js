// Configuration
const API_BASE_URL = 'http://localhost:3001/api'; // Change this to your backend URL
const REFRESH_INTERVAL = 60000; // Refresh every minute

// State
let currentDate = new Date();
let events = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateCurrentDateDisplay();
    setupEventListeners();
    loadEvents();
    renderCalendar();
    
    // Auto-refresh events
    setInterval(() => {
        loadEvents();
    }, REFRESH_INTERVAL);
});

function setupEventListeners() {
    document.getElementById('prevMonth').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    document.getElementById('nextMonth').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });
}

function updateCurrentDateDisplay() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', options);
}

async function loadEvents() {
    try {
        const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
        
        const startStr = startDate.toISOString().split('T')[0];
        const endStr = endDate.toISOString().split('T')[0];
        
        const response = await fetch(`${API_BASE_URL}/calendar?startDate=${startStr}&endDate=${endStr}`);
        
        if (!response.ok) {
            throw new Error('Failed to load events');
        }
        
        events = await response.json();
        renderCalendar();
        renderTodayEvents();
        
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('error').classList.add('hidden');
    } catch (error) {
        console.error('Error loading events:', error);
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('error').classList.remove('hidden');
        document.getElementById('error').textContent = 'Failed to load events. Please check your connection.';
    }
}

function renderCalendar() {
    const calendarEl = document.getElementById('calendar');
    calendarEl.innerHTML = '';
    
    // Update month/year display
    const monthYear = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    document.getElementById('monthYear').textContent = monthYear;
    
    // Get first day of month and number of days
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    // Day headers
    const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayHeaders.forEach(day => {
        const headerEl = document.createElement('div');
        headerEl.className = 'text-center font-semibold text-gray-700 py-2';
        headerEl.textContent = day;
        calendarEl.appendChild(headerEl);
    });
    
    // Empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
        const emptyEl = document.createElement('div');
        emptyEl.className = 'aspect-square bg-gray-50 rounded';
        calendarEl.appendChild(emptyEl);
    }
    
    // Days of the month
    const today = new Date();
    const isCurrentMonth = today.getMonth() === month && today.getFullYear() === year;
    
    for (let day = 1; day <= daysInMonth; day++) {
        const dayEl = document.createElement('div');
        dayEl.className = 'aspect-square bg-white border border-gray-200 rounded p-2 overflow-y-auto';
        
        const isToday = isCurrentMonth && day === today.getDate();
        if (isToday) {
            dayEl.classList.add('ring-2', 'ring-blue-500', 'bg-blue-50');
        }
        
        // Day number
        const dayNumberEl = document.createElement('div');
        dayNumberEl.className = `font-semibold mb-1 ${isToday ? 'text-blue-600' : 'text-gray-900'}`;
        dayNumberEl.textContent = day;
        dayEl.appendChild(dayNumberEl);
        
        // Events for this day
        const dayDate = new Date(year, month, day);
        const dayEvents = getEventsForDate(dayDate);
        
        if (dayEvents.length > 0) {
            const eventsContainer = document.createElement('div');
            eventsContainer.className = 'space-y-1';
            
            dayEvents.slice(0, 3).forEach(event => {
                const eventEl = document.createElement('div');
                eventEl.className = 'text-xs p-1 rounded truncate';
                
                // Color code by user or use default
                const colors = [
                    'bg-blue-100 text-blue-800',
                    'bg-green-100 text-green-800',
                    'bg-purple-100 text-purple-800',
                    'bg-yellow-100 text-yellow-800',
                    'bg-pink-100 text-pink-800',
                ];
                const colorIndex = event.user?.name?.charCodeAt(0) % colors.length || 0;
                eventEl.className += ` ${colors[colorIndex]}`;
                
                const timeStr = formatEventTime(event);
                eventEl.textContent = timeStr ? `${timeStr} ${event.title}` : event.title;
                eventEl.title = `${event.title}${event.description ? ': ' + event.description : ''}`;
                eventsContainer.appendChild(eventEl);
            });
            
            if (dayEvents.length > 3) {
                const moreEl = document.createElement('div');
                moreEl.className = 'text-xs text-gray-500 font-medium';
                moreEl.textContent = `+${dayEvents.length - 3} more`;
                eventsContainer.appendChild(moreEl);
            }
            
            dayEl.appendChild(eventsContainer);
        }
        
        calendarEl.appendChild(dayEl);
    }
}

function getEventsForDate(date) {
    const dateStr = date.toISOString().split('T')[0];
    return events.filter(event => {
        const eventDate = new Date(event.startDate);
        const eventDateStr = eventDate.toISOString().split('T')[0];
        return eventDateStr === dateStr;
    });
}

function formatEventTime(event) {
    if (event.allDay) {
        return '';
    }
    
    const startDate = new Date(event.startDate);
    return startDate.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
    });
}

function renderTodayEvents() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayEvents = events.filter(event => {
        const eventDate = new Date(event.startDate);
        eventDate.setHours(0, 0, 0, 0);
        return eventDate.getTime() === today.getTime();
    }).sort((a, b) => {
        return new Date(a.startDate) - new Date(b.startDate);
    });
    
    const container = document.getElementById('todayEventsList');
    container.innerHTML = '';
    
    if (todayEvents.length === 0) {
        container.innerHTML = '<p class="text-gray-500">No events scheduled for today.</p>';
        return;
    }
    
    todayEvents.forEach(event => {
        const eventEl = document.createElement('div');
        eventEl.className = 'border-l-4 border-blue-500 pl-4 py-2 bg-gray-50 rounded-r';
        
        const timeStr = formatEventTime(event);
        const timeDisplay = timeStr ? `<span class="font-semibold text-gray-700">${timeStr}</span>` : '<span class="font-semibold text-gray-700">All Day</span>';
        
        eventEl.innerHTML = `
            <div class="flex justify-between items-start">
                <div class="flex-1">
                    <div class="font-semibold text-gray-900">${escapeHtml(event.title)}</div>
                    ${event.description ? `<div class="text-sm text-gray-600 mt-1">${escapeHtml(event.description)}</div>` : ''}
                    ${event.user ? `<div class="text-xs text-gray-500 mt-1">${escapeHtml(event.user.name || event.user.email || '')}</div>` : ''}
                </div>
                <div class="ml-4">${timeDisplay}</div>
            </div>
        `;
        
        container.appendChild(eventEl);
    });
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

