// Personal Finance Tracker Application
class FinanceTracker {
    constructor() {
    // Clear all finance-related data from localStorage for a fresh start
    localStorage.removeItem('finance_users');
    localStorage.removeItem('finance_transactions');
    localStorage.removeItem('finance_budgets');
    localStorage.removeItem('finance_goals');
    localStorage.removeItem('current_user');
        this.currentUser = null;
        this.currentPage = 'dashboard';
        this.editingTransaction = null;
        this.editingBudget = null;
        this.editingGoal = null;
        
        // Initialize sample data if not exists
        this.initializeSampleData();
        
        // Initialize the application
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuthState();
    }

    initializeSampleData() {
    // No sample data initialization
    }

    setupEventListeners() {
        // Auth events
        document.getElementById('show-register').addEventListener('click', (e) => {
            e.preventDefault();
            this.showRegisterForm();
        });
        
        document.getElementById('show-login').addEventListener('click', (e) => {
            e.preventDefault();
            this.showLoginForm();
        });

        document.getElementById('login-btn').addEventListener('click', () => this.login());
        document.getElementById('register-btn').addEventListener('click', () => this.register());
        document.getElementById('logout-btn').addEventListener('click', () => this.logout());

        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const page = e.target.getAttribute('data-page');
                this.showPage(page);
            });
        });

        // Modal events
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => this.closeModal());
        });

        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            });
        });

        // Transaction events
        document.getElementById('add-transaction-btn').addEventListener('click', () => this.openTransactionModal());
        document.getElementById('save-transaction-btn').addEventListener('click', () => this.saveTransaction());

        // Budget events
        document.getElementById('add-budget-btn').addEventListener('click', () => this.openBudgetModal());
        document.getElementById('save-budget-btn').addEventListener('click', () => this.saveBudget());

        // Goal events
        document.getElementById('add-goal-btn').addEventListener('click', () => this.openGoalModal());
        document.getElementById('save-goal-btn').addEventListener('click', () => this.saveGoal());

        // Export events
        document.getElementById('export-csv-btn').addEventListener('click', () => this.exportCSV());
        document.getElementById('export-pdf-btn').addEventListener('click', () => this.exportPDF());

        // Enter key for login
        document.getElementById('login-password').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.login();
        });
    }

    checkAuthState() {
        const userData = localStorage.getItem('current_user');
        if (userData) {
            this.currentUser = JSON.parse(userData);
            this.showApp();
        } else {
            this.showAuth();
        }
    }

    showLoginForm() {
        document.getElementById('login-form').classList.add('active');
        document.getElementById('register-form').classList.remove('active');
    }

    showRegisterForm() {
        document.getElementById('register-form').classList.add('active');
        document.getElementById('login-form').classList.remove('active');
    }

    login() {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        const users = JSON.parse(localStorage.getItem('finance_users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            this.currentUser = user;
            localStorage.setItem('current_user', JSON.stringify(user));
            document.getElementById('user-name').textContent = user.name;
            this.showNotification('Welcome back!', 'success');
            this.showApp();
        } else {
            this.showNotification('Invalid email or password', 'error');
        }
    }

    register() {
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;

        if (!name || !email || !password) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        const users = JSON.parse(localStorage.getItem('finance_users') || '[]');
        
        if (users.find(u => u.email === email)) {
            this.showNotification('Email already exists', 'error');
            return;
        }

        const newUser = {
            id: Date.now(),
            name,
            email,
            password,
            createdAt: new Date().toISOString().split('T')[0]
        };

        users.push(newUser);
        localStorage.setItem('finance_users', JSON.stringify(users));

        this.currentUser = newUser;
        localStorage.setItem('current_user', JSON.stringify(newUser));
        document.getElementById('user-name').textContent = newUser.name;
        
        this.showNotification('Account created successfully!', 'success');
        this.showApp();
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('current_user');
        this.showAuth();
        this.showNotification('Logged out successfully', 'info');
    }

    showAuth() {
        document.getElementById('auth-page').classList.add('active');
        document.getElementById('app-page').classList.remove('active');
    }

    showApp() {
        document.getElementById('auth-page').classList.remove('active');
        document.getElementById('app-page').classList.add('active');
        this.showPage('dashboard');
    }

    showPage(pageId) {
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-page="${pageId}"]`).classList.add('active');

        // Update page content
        document.querySelectorAll('.app-page').forEach(page => {
            page.classList.remove('active');
        });
        document.getElementById(`${pageId}-page`).classList.add('active');

        this.currentPage = pageId;

        // Load page-specific data
        switch(pageId) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'transactions':
                this.loadTransactions();
                break;
            case 'budgets':
                this.loadBudgets();
                break;
            case 'goals':
                this.loadGoals();
                break;
            case 'reports':
                this.loadReports();
                break;
        }
    }

    loadDashboard() {
        const transactions = this.getUserTransactions();
        const budgets = this.getUserBudgets();
        
        // Calculate totals
        const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + Math.abs(t.amount), 0);
        const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + Math.abs(t.amount), 0);
        const netBalance = totalIncome - totalExpenses;
        
        // Update overview cards
        document.getElementById('total-income').textContent = this.formatCurrency(totalIncome);
        document.getElementById('total-expenses').textContent = this.formatCurrency(totalExpenses);
        document.getElementById('net-balance').textContent = this.formatCurrency(netBalance);
        
        // Calculate budget status
        const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
        const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
        const budgetPercentage = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
        document.getElementById('budget-status').textContent = `${budgetPercentage}% Used`;

        // Load recent transactions
        this.loadRecentTransactions();
        
        // Load charts
        this.loadDashboardCharts();
    }

    loadRecentTransactions() {
        const transactions = this.getUserTransactions().slice(0, 5);
        const container = document.getElementById('recent-transactions');
        
        if (transactions.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No transactions yet</p></div>';
            return;
        }

        container.innerHTML = transactions.map(transaction => `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-icon">${this.getCategoryIcon(transaction.category)}</div>
                    <div class="transaction-details">
                        <h5>${transaction.description}</h5>
                        <p>${transaction.category} • ${this.formatDate(transaction.date)}</p>
                    </div>
                </div>
                <div class="transaction-amount ${transaction.type}">
                    ${this.formatCurrency(Math.abs(transaction.amount))}
                </div>
            </div>
        `).join('');
    }

    loadDashboardCharts() {
        this.createMonthlyChart();
        this.createCategoryChart();
    }

    createMonthlyChart() {
        const ctx = document.getElementById('monthly-chart').getContext('2d');
        const transactions = this.getUserTransactions();
        
        // Group by month
        const monthlyData = {};
        transactions.forEach(t => {
            const month = t.date.substring(0, 7); // YYYY-MM
            if (!monthlyData[month]) {
                monthlyData[month] = { income: 0, expenses: 0 };
            }
            if (t.type === 'income') {
                monthlyData[month].income += Math.abs(t.amount);
            } else {
                monthlyData[month].expenses += Math.abs(t.amount);
            }
        });

        const months = Object.keys(monthlyData).sort();
        const incomeData = months.map(m => monthlyData[m].income);
        const expenseData = months.map(m => monthlyData[m].expenses);

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: months.map(m => new Date(m).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })),
                datasets: [{
                    label: 'Income',
                    data: incomeData,
                    backgroundColor: '#1FB8CD'
                }, {
                    label: 'Expenses',
                    data: expenseData,
                    backgroundColor: '#FFC185'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    createCategoryChart() {
        const ctx = document.getElementById('category-chart').getContext('2d');
        const transactions = this.getUserTransactions().filter(t => t.type === 'expense');
        
        const categoryData = {};
        transactions.forEach(t => {
            categoryData[t.category] = (categoryData[t.category] || 0) + Math.abs(t.amount);
        });

        const labels = Object.keys(categoryData);
        const data = Object.values(categoryData);
        const colors = ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F'];

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors.slice(0, labels.length)
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    loadTransactions() {
        const transactions = this.getUserTransactions();
        const container = document.getElementById('transactions-list');
        
        if (transactions.length === 0) {
            container.innerHTML = '<div class="empty-state"><h4>No Transactions</h4><p>Start by adding your first transaction</p><button class="btn btn--primary" onclick="financeTracker.openTransactionModal()">Add Transaction</button></div>';
            return;
        }

        container.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Description</th>
                        <th>Category</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${transactions.map(transaction => `
                        <tr>
                            <td>${this.formatDate(transaction.date)}</td>
                            <td>${transaction.description}</td>
                            <td>${this.getCategoryIcon(transaction.category)} ${transaction.category}</td>
                            <td><span class="status ${transaction.type}">${transaction.type}</span></td>
                            <td class="transaction-amount ${transaction.type}">${this.formatCurrency(Math.abs(transaction.amount))}</td>
                            <td class="transaction-actions">
                                <button class="action-btn" onclick="financeTracker.editTransaction(${transaction.id})" title="Edit">✏️</button>
                                <button class="action-btn" onclick="financeTracker.deleteTransaction(${transaction.id})" title="Delete">🗑️</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    loadBudgets() {
        const budgets = this.getUserBudgets();
        const container = document.getElementById('budgets-list');
        
        if (budgets.length === 0) {
            container.innerHTML = '<div class="empty-state"><h4>No Budgets</h4><p>Create budgets to track your spending</p><button class="btn btn--primary" onclick="financeTracker.openBudgetModal()">Add Budget</button></div>';
            return;
        }

        container.innerHTML = budgets.map(budget => {
            const percentage = Math.min((budget.spent / budget.amount) * 100, 100);
            let progressClass = 'normal';
            if (percentage > 80) progressClass = 'warning';
            if (percentage >= 100) progressClass = 'danger';

            return `
                <div class="card budget-item">
                    <div class="card__body">
                        <div class="budget-header">
                            <div class="budget-info">
                                <h4>${this.getCategoryIcon(budget.category)} ${budget.category}</h4>
                                <div class="budget-amounts">
                                    <p class="budget-spent">Spent: ${this.formatCurrency(budget.spent)}</p>
                                    <p class="budget-total">Budget: ${this.formatCurrency(budget.amount)}</p>
                                </div>
                            </div>
                            <div class="transaction-actions">
                                <button class="action-btn" onclick="financeTracker.editBudget(${budget.id})" title="Edit">✏️</button>
                                <button class="action-btn" onclick="financeTracker.deleteBudget(${budget.id})" title="Delete">🗑️</button>
                            </div>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill ${progressClass}" style="width: ${percentage}%"></div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    loadGoals() {
        const goals = this.getUserGoals();
        const container = document.getElementById('goals-list');
        
        if (goals.length === 0) {
            container.innerHTML = '<div class="empty-state"><h4>No Goals</h4><p>Set financial goals to stay motivated</p><button class="btn btn--primary" onclick="financeTracker.openGoalModal()">Add Goal</button></div>';
            return;
        }

        container.innerHTML = goals.map(goal => {
            const percentage = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
            
            return `
                <div class="card goal-item">
                    <div class="card__body">
                        <div class="goal-header">
                            <div class="goal-info">
                                <h4>${goal.name}</h4>
                                <div class="goal-category">${goal.category}</div>
                                <div class="goal-date">Target: ${this.formatDate(goal.targetDate)}</div>
                            </div>
                            <div class="goal-amounts">
                                <p class="goal-progress">${this.formatCurrency(goal.currentAmount)} / ${this.formatCurrency(goal.targetAmount)}</p>
                                <div class="transaction-actions">
                                    <button class="action-btn" onclick="financeTracker.editGoal(${goal.id})" title="Edit">✏️</button>
                                    <button class="action-btn" onclick="financeTracker.deleteGoal(${goal.id})" title="Delete">🗑️</button>
                                </div>
                            </div>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill normal" style="width: ${percentage}%"></div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    loadReports() {
        this.createTrendChart();
        this.createBudgetComplianceChart();
    }

    createTrendChart() {
        const ctx = document.getElementById('trend-chart').getContext('2d');
        const transactions = this.getUserTransactions();
        
        // Group by month
        const monthlyData = {};
        transactions.forEach(t => {
            const month = t.date.substring(0, 7);
            if (!monthlyData[month]) {
                monthlyData[month] = { income: 0, expenses: 0 };
            }
            if (t.type === 'income') {
                monthlyData[month].income += Math.abs(t.amount);
            } else {
                monthlyData[month].expenses += Math.abs(t.amount);
            }
        });

        const months = Object.keys(monthlyData).sort();
        const incomeData = months.map(m => monthlyData[m].income);
        const expenseData = months.map(m => monthlyData[m].expenses);

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: months.map(m => new Date(m).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })),
                datasets: [{
                    label: 'Income',
                    data: incomeData,
                    borderColor: '#1FB8CD',
                    backgroundColor: 'rgba(31, 184, 205, 0.1)',
                    fill: true
                }, {
                    label: 'Expenses',
                    data: expenseData,
                    borderColor: '#FFC185',
                    backgroundColor: 'rgba(255, 193, 133, 0.1)',
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    createBudgetComplianceChart() {
        const ctx = document.getElementById('budget-chart').getContext('2d');
        const budgets = this.getUserBudgets();
        
        const labels = budgets.map(b => b.category);
        const budgetData = budgets.map(b => b.amount);
        const spentData = budgets.map(b => b.spent);

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Budget',
                    data: budgetData,
                    backgroundColor: '#1FB8CD'
                }, {
                    label: 'Spent',
                    data: spentData,
                    backgroundColor: '#FFC185'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    // Modal functions
    openTransactionModal(transactionId = null) {
        this.editingTransaction = transactionId;
        const modal = document.getElementById('transaction-modal');
        const title = document.getElementById('transaction-modal-title');
        
        if (transactionId) {
            title.textContent = 'Edit Transaction';
            const transaction = this.getUserTransactions().find(t => t.id === transactionId);
            document.getElementById('transaction-type').value = transaction.type;
            document.getElementById('transaction-amount').value = Math.abs(transaction.amount);
            document.getElementById('transaction-category').value = transaction.category;
            document.getElementById('transaction-date').value = transaction.date;
            document.getElementById('transaction-description').value = transaction.description;
        } else {
            title.textContent = 'Add Transaction';
            document.getElementById('transaction-type').value = 'expense';
            document.getElementById('transaction-amount').value = '';
            document.getElementById('transaction-category').value = 'Food';
            document.getElementById('transaction-date').value = new Date().toISOString().split('T')[0];
            document.getElementById('transaction-description').value = '';
        }
        
        modal.classList.remove('hidden');
    }

    openBudgetModal(budgetId = null) {
        this.editingBudget = budgetId;
        const modal = document.getElementById('budget-modal');
        
        if (budgetId) {
            const budget = this.getUserBudgets().find(b => b.id === budgetId);
            document.getElementById('budget-category').value = budget.category;
            document.getElementById('budget-amount').value = budget.amount;
            document.getElementById('budget-period').value = budget.period;
        } else {
            document.getElementById('budget-category').value = 'Food';
            document.getElementById('budget-amount').value = '';
            document.getElementById('budget-period').value = 'monthly';
        }
        
        modal.classList.remove('hidden');
    }

    openGoalModal(goalId = null) {
        this.editingGoal = goalId;
        const modal = document.getElementById('goal-modal');
        
        if (goalId) {
            const goal = this.getUserGoals().find(g => g.id === goalId);
            document.getElementById('goal-name').value = goal.name;
            document.getElementById('goal-target').value = goal.targetAmount;
            document.getElementById('goal-current').value = goal.currentAmount;
            document.getElementById('goal-date').value = goal.targetDate;
            document.getElementById('goal-category').value = goal.category;
        } else {
            document.getElementById('goal-name').value = '';
            document.getElementById('goal-target').value = '';
            document.getElementById('goal-current').value = '0';
            document.getElementById('goal-date').value = '';
            document.getElementById('goal-category').value = 'Savings';
        }
        
        modal.classList.remove('hidden');
    }

    closeModal() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
        this.editingTransaction = null;
        this.editingBudget = null;
        this.editingGoal = null;
    }

    // CRUD Operations
    saveTransaction() {
        const type = document.getElementById('transaction-type').value;
        const amount = parseFloat(document.getElementById('transaction-amount').value);
        const category = document.getElementById('transaction-category').value;
        const date = document.getElementById('transaction-date').value;
        const description = document.getElementById('transaction-description').value;

        if (!amount || !category || !date || !description) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        const transactions = JSON.parse(localStorage.getItem('finance_transactions') || '[]');
        
        if (this.editingTransaction) {
            const index = transactions.findIndex(t => t.id === this.editingTransaction);
            transactions[index] = {
                ...transactions[index],
                amount: type === 'expense' ? -Math.abs(amount) : Math.abs(amount),
                type,
                category,
                date,
                description
            };
            this.showNotification('Transaction updated successfully', 'success');
        } else {
            const newTransaction = {
                id: Date.now(),
                userId: this.currentUser.id,
                amount: type === 'expense' ? -Math.abs(amount) : Math.abs(amount),
                type,
                category,
                date,
                description
            };
            transactions.push(newTransaction);
            this.showNotification('Transaction added successfully', 'success');
        }

        localStorage.setItem('finance_transactions', JSON.stringify(transactions));
        this.updateBudgetSpent();
        this.closeModal();
        this.loadTransactions();
        if (this.currentPage === 'dashboard') {
            this.loadDashboard();
        }
    }

    editTransaction(id) {
        this.openTransactionModal(id);
    }

    deleteTransaction(id) {
        if (!confirm('Are you sure you want to delete this transaction?')) return;

        const transactions = JSON.parse(localStorage.getItem('finance_transactions') || '[]');
        const filtered = transactions.filter(t => t.id !== id);
        localStorage.setItem('finance_transactions', JSON.stringify(filtered));
        
        this.showNotification('Transaction deleted successfully', 'success');
        this.updateBudgetSpent();
        this.loadTransactions();
        if (this.currentPage === 'dashboard') {
            this.loadDashboard();
        }
    }

    saveBudget() {
        const category = document.getElementById('budget-category').value;
        const amount = parseFloat(document.getElementById('budget-amount').value);
        const period = document.getElementById('budget-period').value;

        if (!amount || amount <= 0) {
            this.showNotification('Please enter a valid amount', 'error');
            return;
        }

        const budgets = JSON.parse(localStorage.getItem('finance_budgets') || '[]');
        
        if (this.editingBudget) {
            const index = budgets.findIndex(b => b.id === this.editingBudget);
            budgets[index] = {
                ...budgets[index],
                category,
                amount,
                period
            };
            this.showNotification('Budget updated successfully', 'success');
        } else {
            const newBudget = {
                id: Date.now(),
                userId: this.currentUser.id,
                category,
                amount,
                period,
                spent: 0,
                startDate: new Date().toISOString().split('T')[0],
                endDate: period === 'monthly' ? 
                    new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0] :
                    new Date(new Date().getFullYear(), 11, 31).toISOString().split('T')[0]
            };
            budgets.push(newBudget);
            this.showNotification('Budget created successfully', 'success');
        }

        localStorage.setItem('finance_budgets', JSON.stringify(budgets));
        this.updateBudgetSpent();
        this.closeModal();
        this.loadBudgets();
    }

    editBudget(id) {
        this.openBudgetModal(id);
    }

    deleteBudget(id) {
        if (!confirm('Are you sure you want to delete this budget?')) return;

        const budgets = JSON.parse(localStorage.getItem('finance_budgets') || '[]');
        const filtered = budgets.filter(b => b.id !== id);
        localStorage.setItem('finance_budgets', JSON.stringify(filtered));
        
        this.showNotification('Budget deleted successfully', 'success');
        this.loadBudgets();
    }

    saveGoal() {
        const name = document.getElementById('goal-name').value;
        const targetAmount = parseFloat(document.getElementById('goal-target').value);
        const currentAmount = parseFloat(document.getElementById('goal-current').value);
        const targetDate = document.getElementById('goal-date').value;
        const category = document.getElementById('goal-category').value;

        if (!name || !targetAmount || targetAmount <= 0 || !targetDate) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }

        const goals = JSON.parse(localStorage.getItem('finance_goals') || '[]');
        
        if (this.editingGoal) {
            const index = goals.findIndex(g => g.id === this.editingGoal);
            goals[index] = {
                ...goals[index],
                name,
                targetAmount,
                currentAmount,
                targetDate,
                category
            };
            this.showNotification('Goal updated successfully', 'success');
        } else {
            const newGoal = {
                id: Date.now(),
                userId: this.currentUser.id,
                name,
                targetAmount,
                currentAmount: currentAmount || 0,
                targetDate,
                category
            };
            goals.push(newGoal);
            this.showNotification('Goal created successfully', 'success');
        }

        localStorage.setItem('finance_goals', JSON.stringify(goals));
        this.closeModal();
        this.loadGoals();
    }

    editGoal(id) {
        this.openGoalModal(id);
    }

    deleteGoal(id) {
        if (!confirm('Are you sure you want to delete this goal?')) return;

        const goals = JSON.parse(localStorage.getItem('finance_goals') || '[]');
        const filtered = goals.filter(g => g.id !== id);
        localStorage.setItem('finance_goals', JSON.stringify(filtered));
        
        this.showNotification('Goal deleted successfully', 'success');
        this.loadGoals();
    }

    // Utility functions
    getUserTransactions() {
        const transactions = JSON.parse(localStorage.getItem('finance_transactions') || '[]');
        return transactions.filter(t => t.userId === this.currentUser.id).sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    getUserBudgets() {
        const budgets = JSON.parse(localStorage.getItem('finance_budgets') || '[]');
        return budgets.filter(b => b.userId === this.currentUser.id);
    }

    getUserGoals() {
        const goals = JSON.parse(localStorage.getItem('finance_goals') || '[]');
        return goals.filter(g => g.userId === this.currentUser.id);
    }

    updateBudgetSpent() {
        const budgets = JSON.parse(localStorage.getItem('finance_budgets') || '[]');
        const transactions = this.getUserTransactions();
        
        budgets.forEach(budget => {
            if (budget.userId === this.currentUser.id) {
                const categoryExpenses = transactions.filter(t => 
                    t.type === 'expense' && 
                    t.category === budget.category &&
                    t.date >= budget.startDate &&
                    t.date <= budget.endDate
                );
                budget.spent = categoryExpenses.reduce((sum, t) => sum + Math.abs(t.amount), 0);
            }
        });

        localStorage.setItem('finance_budgets', JSON.stringify(budgets));
    }

    exportCSV() {
        const transactions = this.getUserTransactions();
        let csv = 'Date,Description,Category,Type,Amount\n';
        
        transactions.forEach(t => {
            csv += `${t.date},${t.description},${t.category},${t.type},${Math.abs(t.amount)}\n`;
        });

        this.downloadFile(csv, 'transactions.csv', 'text/csv');
        this.showNotification('CSV exported successfully', 'success');
    }

    exportPDF() {
        // Simple PDF export simulation
        const transactions = this.getUserTransactions();
        let content = 'PERSONAL FINANCE REPORT\n\n';
        content += `Generated on: ${new Date().toLocaleDateString()}\n`;
        content += `User: ${this.currentUser.name}\n\n`;
        content += 'RECENT TRANSACTIONS:\n';
        
        transactions.slice(0, 10).forEach(t => {
            content += `${t.date} - ${t.description} - ${t.category} - ${this.formatCurrency(Math.abs(t.amount))}\n`;
        });

        this.downloadFile(content, 'finance-report.txt', 'text/plain');
        this.showNotification('Report exported successfully', 'success');
    }

    downloadFile(content, filename, contentType) {
        const blob = new Blob([content], { type: contentType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-title">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
                <div class="notification-message">${message}</div>
            </div>
            <button class="notification-close">&times;</button>
        `;

        document.getElementById('notifications').appendChild(notification);

        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });

        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }

    formatCurrency(amount) {
        return '₹' + amount.toLocaleString('en-IN');
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-IN');
    }

    getCategoryIcon(category) {
        const icons = {
            'Salary': '💼',
            'Freelance': '💻',
            'Food': '🍕',
            'Transportation': '🚗',
            'Entertainment': '🎬',
            'Shopping': '🛍️',
            'Savings': '💰',
            'Travel': '✈️',
            'Education': '📚',
            'Health': '🏥'
        };
        return icons[category] || '💰';
    }
}

// Initialize the application
const financeTracker = new FinanceTracker();

// Global functions for onclick handlers
window.showPage = (pageId) => financeTracker.showPage(pageId);
window.closeModal = () => financeTracker.closeModal();