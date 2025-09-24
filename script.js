class TodoApp {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.currentSort = 'newest';
        this.editingTaskId = null;
        this.selectedTasks = new Set();

        this.initializeElements();
        this.bindEvents();
        this.loadTasks();
        this.render();
    }

    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.prioritySelect = document.getElementById('prioritySelect');
        this.dueDateSelect = document.getElementById('dueDateSelect');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.tasksContainer = document.getElementById('tasksContainer');
        this.emptyState = document.getElementById('emptyState');
        this.filterButtons = document.querySelectorAll('.filter-btn');
        this.sortSelect = document.getElementById('sortSelect');
        this.totalTasksElement = document.getElementById('totalTasks');
        this.completedTasksElement = document.getElementById('completedTasks');
        this.pendingTasksElement = document.getElementById('pendingTasks');
        this.themeToggle = document.getElementById('themeToggle');
        this.editModal = document.getElementById('editModal');
        this.editTaskInput = document.getElementById('editTaskInput');
        this.editPrioritySelect = document.getElementById('editPrioritySelect');
        this.editDueDateSelect = document.getElementById('editDueDateSelect');
        this.saveEditBtn = document.getElementById('saveEditBtn');
        this.cancelEditBtn = document.getElementById('cancelEditBtn');
        this.modalClose = document.getElementById('modalClose');
        this.bulkActions = document.getElementById('bulkActions');
        this.selectAllBtn = document.getElementById('selectAllBtn');
        this.deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
        this.completeSelectedBtn = document.getElementById('completeSelectedBtn');
    }

    bindEvents() {
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', () => this.setFilter(btn.dataset.filter));
        });

        this.sortSelect.addEventListener('change', (e) => {
            this.currentSort = e.target.value;
            this.render();
        });

        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        this.saveEditBtn.addEventListener('click', () => this.saveEdit());
        this.cancelEditBtn.addEventListener('click', () => this.closeEditModal());
        this.modalClose.addEventListener('click', () => this.closeEditModal());

        this.editModal.addEventListener('click', (e) => {
            if (e.target === this.editModal) this.closeEditModal();
        });

        this.selectAllBtn.addEventListener('click', () => this.toggleSelectAll());
        this.deleteSelectedBtn.addEventListener('click', () => this.deleteSelected());
        this.completeSelectedBtn.addEventListener('click', () => this.completeSelected());

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.editModal.style.display === 'block') {
                this.closeEditModal();
            }
        });
    }

    addTask() {
        const text = this.taskInput.value.trim();
        const priority = this.prioritySelect.value;
        const dueDate = this.dueDateSelect.value;

        if (!text) {
            this.showNotification('请输入任务内容', 'error');
            return;
        }

        const task = {
            id: Date.now(),
            text,
            priority,
            dueDate: dueDate || null,
            completed: false,
            createdAt: new Date().toISOString(),
            selected: false
        };

        this.tasks.unshift(task);
        this.taskInput.value = '';
        this.prioritySelect.value = 'medium';
        this.dueDateSelect.value = '';
        this.saveTasks();
        this.render();
        this.showNotification('任务添加成功', 'success');
    }

    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            this.editingTaskId = id;
            this.editTaskInput.value = task.text;
            this.editPrioritySelect.value = task.priority;
            this.editDueDateSelect.value = task.dueDate || '';
            this.editModal.style.display = 'block';
            this.editTaskInput.focus();
        }
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
            this.showNotification(task.completed ? '任务已完成' : '任务已恢复', 'success');
        }
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.selectedTasks.delete(id);
        this.saveTasks();
        this.render();
        this.showNotification('任务已删除', 'success');
    }

    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            this.editingTaskId = id;
            this.editTaskInput.value = task.text;
            this.editPrioritySelect.value = task.priority;
            this.editModal.style.display = 'block';
            this.editTaskInput.focus();
        }
    }

    saveEdit() {
        const task = this.tasks.find(t => t.id === this.editingTaskId);
        if (task) {
            const newText = this.editTaskInput.value.trim();
            if (!newText) {
                this.showNotification('请输入任务内容', 'error');
                return;
            }

            task.text = newText;
            task.priority = this.editPrioritySelect.value;
            task.dueDate = this.editDueDateSelect.value || null;
            this.saveTasks();
            this.render();
            this.closeEditModal();
            this.showNotification('任务已更新', 'success');
        }
    }

    closeEditModal() {
        this.editModal.style.display = 'none';
        this.editingTaskId = null;
        this.editTaskInput.value = '';
        this.editDueDateSelect.value = '';
    }

    toggleTaskSelection(id) {
        if (this.selectedTasks.has(id)) {
            this.selectedTasks.delete(id);
        } else {
            this.selectedTasks.add(id);
        }
        this.updateBulkActions();
    }

    toggleSelectAll() {
        const visibleTasks = this.getFilteredTasks();
        const allSelected = visibleTasks.every(task => this.selectedTasks.has(task.id));

        if (allSelected) {
            visibleTasks.forEach(task => this.selectedTasks.delete(task.id));
        } else {
            visibleTasks.forEach(task => this.selectedTasks.add(task.id));
        }

        this.updateBulkActions();
        this.render();
    }

    deleteSelected() {
        if (this.selectedTasks.size === 0) return;

        if (confirm(`确定要删除选中的 ${this.selectedTasks.size} 个任务吗？`)) {
            this.tasks = this.tasks.filter(task => !this.selectedTasks.has(task.id));
            this.selectedTasks.clear();
            this.saveTasks();
            this.render();
            this.showNotification('选中的任务已删除', 'success');
        }
    }

    completeSelected() {
        if (this.selectedTasks.size === 0) return;

        this.selectedTasks.forEach(id => {
            const task = this.tasks.find(t => t.id === id);
            if (task) {
                task.completed = true;
            }
        });

        this.selectedTasks.clear();
        this.saveTasks();
        this.render();
        this.showNotification('选中的任务已完成', 'success');
    }

    updateBulkActions() {
        const visibleTasks = this.getFilteredTasks();
        const selectedCount = this.selectedTasks.size;

        if (selectedCount > 0) {
            this.bulkActions.style.display = 'flex';
            this.selectAllBtn.innerHTML = `<i class="fas fa-check-square"></i> 全选 (${selectedCount}/${visibleTasks.length})`;
        } else {
            this.bulkActions.style.display = 'none';
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        this.selectedTasks.clear();
        this.updateBulkActions();

        this.filterButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });

        this.render();
    }

    getFilteredTasks() {
        let filtered = [...this.tasks];

        switch (this.currentFilter) {
            case 'pending':
                filtered = filtered.filter(task => !task.completed);
                break;
            case 'completed':
                filtered = filtered.filter(task => task.completed);
                break;
            case 'high':
                filtered = filtered.filter(task => task.priority === 'high');
                break;
            case 'overdue':
                filtered = filtered.filter(task =>
                    task.dueDate && this.getDueDateStatus(task.dueDate) === 'overdue'
                );
                break;
            case 'today':
                filtered = filtered.filter(task =>
                    task.dueDate && this.getDueDateStatus(task.dueDate) === 'due-today'
                );
                break;
        }

        return this.sortTasks(filtered);
    }

    sortTasks(tasks) {
        const sorted = [...tasks];

        switch (this.currentSort) {
            case 'oldest':
                sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                break;
            case 'priority':
                const priorityOrder = { high: 0, medium: 1, low: 2 };
                sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
                break;
            case 'dueDate':
                sorted.sort((a, b) => {
                    const aHasDate = a.dueDate ? 1 : 0;
                    const bHasDate = b.dueDate ? 1 : 0;
                    if (aHasDate !== bHasDate) {
                        return bHasDate - aHasDate;
                    }
                    if (a.dueDate && b.dueDate) {
                        return new Date(a.dueDate) - new Date(b.dueDate);
                    }
                    return new Date(b.createdAt) - new Date(a.createdAt);
                });
                break;
            case 'alphabetical':
                sorted.sort((a, b) => a.text.localeCompare(b.text));
                break;
            case 'newest':
            default:
                sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
        }

        return sorted;
    }

    render() {
        const tasks = this.getFilteredTasks();

        if (tasks.length === 0) {
            this.tasksContainer.innerHTML = '';
            this.tasksContainer.appendChild(this.emptyState);
        } else {
            this.tasksContainer.innerHTML = '';
            tasks.forEach(task => this.renderTask(task));
        }

        this.updateStats();
        this.updateBulkActions();
    }

    renderTask(task) {
        const taskElement = document.createElement('div');
        taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;

        const priorityClass = `priority-${task.priority}`;
        const isChecked = this.selectedTasks.has(task.id);

        taskElement.innerHTML = `
            <div class="task-checkbox ${task.completed ? 'checked' : ''}"
                 onclick="todoApp.toggleTask(${task.id})">
                ${task.completed ? '<i class="fas fa-check"></i>' : ''}
            </div>
            <div class="task-content">
                <div class="task-text">${this.escapeHtml(task.text)}</div>
                <div class="task-meta">
                    <span class="priority-badge ${priorityClass}">${this.getPriorityText(task.priority)}</span>
                    ${task.dueDate ? `
                        <span class="due-date-badge ${this.getDueDateStatus(task.dueDate)}">
                            <i class="fas fa-calendar-alt"></i>
                            ${this.formatDueDate(task.dueDate)}
                        </span>
                    ` : ''}
                    <span class="task-date">
                        <i class="fas fa-clock"></i>
                        ${this.formatDate(task.createdAt)}
                    </span>
                </div>
            </div>
            <div class="task-actions">
                <button class="task-btn edit" onclick="todoApp.editTask(${task.id})" title="编辑">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="task-btn delete" onclick="todoApp.deleteTask(${task.id})" title="删除">
                    <i class="fas fa-trash"></i>
                </button>
                <input type="checkbox" class="task-select" ${isChecked ? 'checked' : ''}
                       onchange="todoApp.toggleTaskSelection(${task.id})">
            </div>
        `;

        this.tasksContainer.appendChild(taskElement);
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;

        this.totalTasksElement.textContent = total;
        this.completedTasksElement.textContent = completed;
        this.pendingTasksElement.textContent = pending;
    }

    getPriorityText(priority) {
        const priorityMap = {
            high: '高',
            medium: '中',
            low: '低'
        };
        return priorityMap[priority] || priority;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return '今天';
        } else if (diffDays === 1) {
            return '昨天';
        } else if (diffDays < 7) {
            return `${diffDays}天前`;
        } else {
            return date.toLocaleDateString('zh-CN');
        }
    }

    getDueDateStatus(dueDate) {
        if (!dueDate) return '';

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const due = new Date(dueDate);
        due.setHours(0, 0, 0, 0);

        const diffTime = due - today;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
            return 'overdue';
        } else if (diffDays === 0) {
            return 'due-today';
        } else if (diffDays <= 7) {
            return 'upcoming';
        } else {
            return 'normal';
        }
    }

    formatDueDate(dueDate) {
        if (!dueDate) return '';

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const due = new Date(dueDate);
        due.setHours(0, 0, 0, 0);

        const diffTime = due - today;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
            return `已过期 ${Math.abs(diffDays)} 天`;
        } else if (diffDays === 0) {
            return '今天到期';
        } else if (diffDays === 1) {
            return '明天到期';
        } else if (diffDays <= 7) {
            return `${diffDays} 天后到期`;
        } else {
            return due.toLocaleDateString('zh-CN');
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    toggleTheme() {
        const body = document.body;
        const currentTheme = body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);

        const icon = this.themeToggle.querySelector('i');
        icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.body.setAttribute('data-theme', savedTheme);

        const icon = this.themeToggle.querySelector('i');
        icon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    saveTasks() {
        localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
    }

    loadTasks() {
        const savedTasks = localStorage.getItem('todoTasks');
        if (savedTasks) {
            this.tasks = JSON.parse(savedTasks);
        }
        this.loadTheme();
        this.initializeDateInputs();
    }

    initializeDateInputs() {
        const today = new Date().toISOString().split('T')[0];
        this.dueDateSelect.min = today;
        this.editDueDateSelect.min = today;
        this.checkOverdueTasks();
    }

    checkOverdueTasks() {
        const overdueTasks = this.tasks.filter(task =>
            !task.completed && task.dueDate && this.getDueDateStatus(task.dueDate) === 'overdue'
        );

        if (overdueTasks.length > 0) {
            setTimeout(() => {
                this.showNotification(`您有 ${overdueTasks.length} 个任务已过期`, 'warning');
            }, 1000);
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 2000);
    }
}

// 添加通知样式
const notificationStyles = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1001;
        animation: slideIn 0.3s ease-out;
        max-width: 300px;
    }

    .notification-success {
        background: linear-gradient(135deg, #10b981, #059669);
    }

    .notification-error {
        background: linear-gradient(135deg, #ef4444, #dc2626);
    }

    .notification-info {
        background: linear-gradient(135deg, #3b82f6, #2563eb);
    }

    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .notification i {
        font-size: 1.2rem;
    }

    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }

    .task-select {
        width: 18px;
        height: 18px;
        cursor: pointer;
        accent-color: var(--primary-color);
    }
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

// 初始化应用
const todoApp = new TodoApp();