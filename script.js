/**
 * 校园小站 - 完整功能修复版
 * 修复：真实文件上传、跑腿确认完成、个人中心我的发布
 */

const STORAGE = {
    USER: 'campus_current_user',
    USERS: 'campus_users',
    TASKS: 'campus_tasks',
    GOODS: 'campus_goods',
    LOSTS: 'campus_losts',
    FILES: 'campus_files',
    ORDERS: 'campus_orders',
    MESSAGES: 'campus_messages'
};

// ========== 初始化数据 ==========
function initData() {
    if (!localStorage.getItem(STORAGE.USERS)) {
        localStorage.setItem(STORAGE.USERS, JSON.stringify([
            { id: 'u1', username: 'stu001', password: '123456', nickname: '张三', phone: '13800138001', stuId: '2024001', balance: 128.5, avatar: '😊' },
            { id: 'u2', username: 'stu002', password: '123456', nickname: '李四', phone: '13800138002', stuId: '2024002', balance: 56.0, avatar: '😎' }
        ]));
    }
    if (!localStorage.getItem(STORAGE.TASKS)) {
        localStorage.setItem(STORAGE.TASKS, JSON.stringify([
            { id: 't1', type: '代取快递', money: 2, desc: '西区快递站，中通包裹，送至3号宿舍楼402', publisher: 'stu001', publisherName: '张三', publisherId: 'u1', time: Date.now() - 3600000, status: '进行中', contact: '微信: zhangsan123', taker: null, takerName: null },
            { id: 't2', type: '代买餐食', money: 3, desc: '食堂一楼麻辣烫，送至教学楼A座203', publisher: 'stu002', publisherName: '李四', publisherId: 'u2', time: Date.now() - 7200000, status: '进行中', contact: 'QQ: 12345678', taker: null, takerName: null }
        ]));
    }
    if (!localStorage.getItem(STORAGE.GOODS)) {
        localStorage.setItem(STORAGE.GOODS, JSON.stringify([
            { id: 'g1', category: '教材', title: '大一高数教材', price: 15, desc: '九成新，笔记完整', publisher: 'stu001', publisherName: '张三', publisherId: 'u1', time: Date.now() - 86400000, status: '在售', images: '📖', buyer: null },
            { id: 'g2', category: '生活', title: '宿舍收纳箱', price: 10, desc: '闲置转让，自提', publisher: 'stu002', publisherName: '李四', publisherId: 'u2', time: Date.now() - 172800000, status: '在售', images: '📦', buyer: null }
        ]));
    }
    if (!localStorage.getItem(STORAGE.LOSTS)) {
        localStorage.setItem(STORAGE.LOSTS, JSON.stringify([
            { id: 'l1', type: '拾物', title: '捡到校园卡', content: '地点：食堂一楼，卡号：2024123456', publisher: 'stu001', publisherName: '张三', publisherId: 'u1', time: Date.now() - 43200000, status: '待认领', contact: '138****1234', resolver: null },
            { id: 'l2', type: '寻物', title: '丢失耳机', content: '地点：教学楼2楼201教室', publisher: 'stu002', publisherName: '李四', publisherId: 'u2', time: Date.now() - 86400000, status: '寻找中', contact: 'QQ: 12345678', resolver: null }
        ]));
    }
    if (!localStorage.getItem(STORAGE.FILES)) {
        localStorage.setItem(STORAGE.FILES, JSON.stringify([
            { id: 'f1', name: '大一全科目课件.zip', size: '15.2 MB', type: '课件', downloadCount: 128, publisher: 'stu001', publisherName: '张三', time: Date.now() - 86400000 },
            { id: 'f2', name: '期末真题合集.pdf', size: '3.8 MB', type: '真题', downloadCount: 256, publisher: 'stu002', publisherName: '李四', time: Date.now() - 172800000 }
        ]));
    }
    if (!localStorage.getItem(STORAGE.ORDERS)) {
        localStorage.setItem(STORAGE.ORDERS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE.MESSAGES)) {
        localStorage.setItem(STORAGE.MESSAGES, JSON.stringify([]));
    }
}

// ========== 用户相关 ==========
function getCurrentUser() {
    const userStr = localStorage.getItem(STORAGE.USER);
    return userStr ? JSON.parse(userStr) : null;
}
function setCurrentUser(user) { localStorage.setItem(STORAGE.USER, JSON.stringify(user)); }
function clearCurrentUser() { localStorage.removeItem(STORAGE.USER); }
function isLogin() { return getCurrentUser() !== null; }
function logout() {
    clearCurrentUser();
    showToast('已退出登录', 'success');
    setTimeout(() => { window.location.href = 'index.html'; }, 500);
}
function needLogin() {
    showToast('请先登录', 'error');
    setTimeout(() => { window.location.href = 'login.html'; }, 500);
}
function showToast(msg, type = 'info') {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.style.cssText = 'position:fixed;bottom:30px;left:50%;transform:translateX(-50%);padding:12px 24px;border-radius:40px;font-size:14px;z-index:1000;opacity:0;transition:opacity 0.3s;pointer-events:none;';
        document.body.appendChild(toast);
    }
    const colors = { success: '#10b981', error: '#ef4444', info: '#667eea' };
    toast.style.background = colors[type] || '#333';
    toast.style.color = 'white';
    toast.textContent = msg;
    toast.style.opacity = '1';
    setTimeout(() => { toast.style.opacity = '0'; }, 2000);
}

// ========== 登录注册 ==========
function switchTab(type) {
    const tabs = document.querySelectorAll('.tab-item');
    const loginBox = document.getElementById('loginBox');
    const regBox = document.getElementById('regBox');
    if (!tabs.length || !loginBox || !regBox) return;
    tabs.forEach((tab, i) => {
        if ((type === 'login' && i === 0) || (type === 'register' && i === 1)) tab.classList.add('active');
        else tab.classList.remove('active');
    });
    if (type === 'login') { loginBox.classList.add('active'); regBox.classList.remove('active'); }
    else { loginBox.classList.remove('active'); regBox.classList.add('active'); }
}
function userLogin() {
    const username = document.getElementById('loginUser')?.value.trim();
    const password = document.getElementById('loginPwd')?.value.trim();
    if (!username || !password) { showToast('请填写账号和密码', 'error'); return; }
    const users = JSON.parse(localStorage.getItem(STORAGE.USERS));
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        setCurrentUser(JSON.parse(JSON.stringify(user)));
        showToast('登录成功', 'success');
        setTimeout(() => { window.location.href = 'index.html'; }, 500);
    } else { showToast('账号或密码错误', 'error'); }
}
function userRegister() {
    const username = document.getElementById('regUser')?.value.trim();
    const password = document.getElementById('regPwd')?.value.trim();
    const confirmPwd = document.getElementById('regPwd2')?.value.trim();
    if (!username || !password || !confirmPwd) { showToast('请填写完整信息', 'error'); return; }
    if (password.length < 6) { showToast('密码至少6位', 'error'); return; }
    if (password !== confirmPwd) { showToast('两次密码不一致', 'error'); return; }
    const users = JSON.parse(localStorage.getItem(STORAGE.USERS));
    if (users.find(u => u.username === username)) { showToast('账号已存在', 'error'); return; }
    const newUser = { id: 'u' + Date.now(), username, password, nickname: username, phone: '', stuId: '', balance: 0, avatar: '👤' };
    users.push(newUser);
    localStorage.setItem(STORAGE.USERS, JSON.stringify(users));
    showToast('注册成功，请登录', 'success');
    switchTab('login');
    document.getElementById('regUser').value = '';
    document.getElementById('regPwd').value = '';
    document.getElementById('regPwd2').value = '';
}

// ========== 跑腿任务 ==========
function loadTasks() { const data = localStorage.getItem(STORAGE.TASKS); return data ? JSON.parse(data) : []; }
function saveTasks(tasks) { localStorage.setItem(STORAGE.TASKS, JSON.stringify(tasks)); }
function renderTasks(filter = 'all') {
    const container = document.getElementById('taskList');
    if (!container) return;
    let tasks = loadTasks();
    if (filter !== 'all') tasks = tasks.filter(t => t.status === filter);
    if (tasks.length === 0) { container.innerHTML = '<div class="empty-msg">✨ 暂无任务，快来发布第一条~</div>'; return; }
    const user = getCurrentUser();
    container.innerHTML = tasks.map(task => `
        <div class="task-item">
            <div class="task-title">📦 ${escapeHtml(task.type)} | 报酬：${task.money}元 <span class="task-badge">${task.status}</span></div>
            <div class="task-desc">${escapeHtml(task.desc)}</div>
            <div class="task-meta">👤 ${escapeHtml(task.publisherName)} · ${formatTime(task.time)} · 📞 ${escapeHtml(task.contact)}</div>
            <div class="task-actions">
                ${task.status === '进行中' && (!user || user.username !== task.publisher) ? `<button class="btn btn-sm" onclick="takeTask('${task.id}')">立即接单</button>` : ''}
                ${task.status === '进行中' && user && user.username === task.publisher ? `<button class="btn btn-sm btn-outline" onclick="cancelTask('${task.id}')">取消任务</button>` : ''}
                ${task.status === '进行中' && user && user.username === task.taker ? `<button class="btn btn-sm btn-success" onclick="completeTask('${task.id}')">确认完成</button>` : ''}
                <button class="btn btn-sm btn-outline" onclick="showTaskDetail('${task.id}')">查看详情</button>
                ${user && user.username === task.publisher && task.status !== '已完成' ? `<button class="btn btn-sm btn-danger" onclick="deleteTask('${task.id}')">删除</button>` : ''}
            </div>
        </div>
    `).join('');
}
function submitTask() {
    if (!isLogin()) return needLogin();
    const type = document.getElementById('taskType')?.value;
    const money = parseFloat(document.getElementById('taskMoney')?.value);
    const desc = document.getElementById('taskDesc')?.value.trim();
    const contact = document.getElementById('taskContact')?.value.trim();
    if (!money || isNaN(money) || money <= 0) { showToast('请填写有效的报酬金额', 'error'); return; }
    if (!desc) { showToast('请填写任务描述', 'error'); return; }
    const user = getCurrentUser();
    const tasks = loadTasks();
    tasks.unshift({ id: Date.now().toString(), type, money, desc, contact: contact || '未填写', publisher: user.username, publisherName: user.nickname, publisherId: user.id, time: Date.now(), status: '进行中', taker: null, takerName: null });
    saveTasks(tasks);
    renderTasks();
    document.getElementById('taskMoney').value = '';
    document.getElementById('taskDesc').value = '';
    document.getElementById('taskContact').value = '';
    showToast('任务发布成功', 'success');
}
function takeTask(taskId) {
    if (!isLogin()) return needLogin();
    const user = getCurrentUser();
    const tasks = loadTasks();
    const task = tasks.find(t => t.id === taskId);
    if (!task) { showToast('任务不存在', 'error'); return; }
    if (task.publisher === user.username) { showToast('不能接自己的任务', 'error'); return; }
    task.taker = user.username;
    task.takerName = user.nickname;
    saveTasks(tasks);
    const orders = JSON.parse(localStorage.getItem(STORAGE.ORDERS));
    orders.push({ id: 'o' + Date.now(), type: '跑腿', taskId, title: task.type, amount: task.money, publisher: task.publisher, taker: user.username, time: Date.now(), status: '进行中' });
    localStorage.setItem(STORAGE.ORDERS, JSON.stringify(orders));
    renderTasks();
    showToast(`接单成功！请联系发布者：${task.contact}`, 'success');
}
function cancelTask(taskId) {
    if (!isLogin()) return needLogin();
    const tasks = loadTasks();
    const task = tasks.find(t => t.id === taskId);
    if (task && task.publisher === getCurrentUser().username) {
        task.status = '已取消';
        saveTasks(tasks);
        renderTasks();
        showToast('任务已取消', 'success');
    }
}
function completeTask(taskId) {
    if (!isLogin()) return needLogin();
    const tasks = loadTasks();
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    if (task.taker !== getCurrentUser().username) { showToast('只有接单者可以确认完成', 'error'); return; }
    task.status = '已完成';
    saveTasks(tasks);
    const orders = JSON.parse(localStorage.getItem(STORAGE.ORDERS));
    const order = orders.find(o => o.taskId === taskId);
    if (order) order.status = '已完成';
    localStorage.setItem(STORAGE.ORDERS, JSON.stringify(orders));
    renderTasks();
    showToast('任务已完成，感谢使用！', 'success');
}
function deleteTask(taskId) {
    const tasks = loadTasks();
    saveTasks(tasks.filter(t => t.id !== taskId));
    renderTasks();
    showToast('删除成功', 'success');
}
function showTaskDetail(taskId) {
    const task = loadTasks().find(t => t.id === taskId);
    if (!task) return;
    showDetailModal('任务详情', `<p><strong>类型：</strong>${task.type}</p><p><strong>报酬：</strong>${task.money}元</p><p><strong>描述：</strong>${task.desc}</p><p><strong>发布人：</strong>${task.publisherName}</p><p><strong>联系方式：</strong>${task.contact}</p><p><strong>状态：</strong>${task.status}</p><p><strong>发布时间：</strong>${new Date(task.time).toLocaleString()}</p>${task.taker ? `<p><strong>接单人：</strong>${task.takerName}</p>` : ''}`);
}

// ========== 二手商品 ==========
function loadGoods() { const data = localStorage.getItem(STORAGE.GOODS); return data ? JSON.parse(data) : []; }
function saveGoods(goods) { localStorage.setItem(STORAGE.GOODS, JSON.stringify(goods)); }
function renderGoods(filter = 'all') {
    const container = document.getElementById('goodsList');
    if (!container) return;
    let goods = loadGoods();
    if (filter !== 'all') goods = goods.filter(g => g.category === filter);
    if (goods.length === 0) { container.innerHTML = '<div class="empty-msg">✨ 暂无商品，快来发布~</div>'; return; }
    const user = getCurrentUser();
    container.innerHTML = goods.map(item => `
        <div class="goods-item">
            <div class="task-title">${item.images} ${escapeHtml(item.title)} | ${item.price}元 <span class="task-badge">${item.status}</span></div>
            <div class="task-desc">${escapeHtml(item.desc)}</div>
            <div class="task-meta">👤 ${escapeHtml(item.publisherName)} · ${formatTime(item.time)}</div>
            <div class="task-actions">
                ${item.status === '在售' && (!user || user.username !== item.publisher) ? `<button class="btn btn-sm" onclick="buyGoods('${item.id}')">立即购买</button>` : ''}
                <button class="btn btn-sm btn-outline" onclick="showGoodsDetail('${item.id}')">查看详情</button>
                ${user && user.username === item.publisher && item.status === '在售' ? `<button class="btn btn-sm btn-danger" onclick="deleteGoods('${item.id}')">下架</button>` : ''}
            </div>
        </div>
    `).join('');
}
function publishGoods() {
    if (!isLogin()) return needLogin();
    const category = document.getElementById('goodsCategory')?.value;
    const title = document.getElementById('goodsTitle')?.value.trim();
    const price = parseFloat(document.getElementById('goodsPrice')?.value);
    const desc = document.getElementById('goodsDesc')?.value.trim();
    if (!title) { showToast('请填写商品名称', 'error'); return; }
    if (!price || isNaN(price) || price <= 0) { showToast('请填写有效的价格', 'error'); return; }
    if (!desc) { showToast('请填写商品描述', 'error'); return; }
    const user = getCurrentUser();
    const goods = loadGoods();
    goods.unshift({ id: Date.now().toString(), category, title, price, desc, publisher: user.username, publisherName: user.nickname, publisherId: user.id, time: Date.now(), status: '在售', images: getCategoryIcon(category), buyer: null });
    saveGoods(goods);
    renderGoods();
    document.getElementById('goodsTitle').value = '';
    document.getElementById('goodsPrice').value = '';
    document.getElementById('goodsDesc').value = '';
    showToast('商品发布成功', 'success');
}
function getCategoryIcon(category) { const icons = { '教材': '📖', '电子': '💻', '生活': '🏠', '其他': '📦' }; return icons[category] || '📦'; }
function buyGoods(goodsId) {
    if (!isLogin()) return needLogin();
    const user = getCurrentUser();
    const goods = loadGoods();
    const item = goods.find(g => g.id === goodsId);
    if (!item) { showToast('商品不存在', 'error'); return; }
    if (item.publisher === user.username) { showToast('不能购买自己的商品', 'error'); return; }
    const users = JSON.parse(localStorage.getItem(STORAGE.USERS));
    const buyer = users.find(u => u.id === user.id);
    if (buyer.balance < item.price) { showToast(`余额不足，当前余额：${buyer.balance.toFixed(2)}元`, 'error'); return; }
    buyer.balance -= item.price;
    const seller = users.find(u => u.id === item.publisherId);
    seller.balance += item.price;
    localStorage.setItem(STORAGE.USERS, JSON.stringify(users));
    setCurrentUser(buyer);
    item.status = '已售';
    item.buyer = user.username;
    saveGoods(goods);
    const orders = JSON.parse(localStorage.getItem(STORAGE.ORDERS));
    orders.push({ id: 'o' + Date.now(), type: '商品', goodsId, title: item.title, amount: item.price, publisher: item.publisher, buyer: user.username, time: Date.now(), status: '已完成' });
    localStorage.setItem(STORAGE.ORDERS, JSON.stringify(orders));
    renderGoods();
    if (document.getElementById('userBalance')) document.getElementById('userBalance').innerText = buyer.balance.toFixed(2);
    showToast(`购买成功！已扣除${item.price}元`, 'success');
}
function deleteGoods(goodsId) { const goods = loadGoods(); saveGoods(goods.filter(g => g.id !== goodsId)); renderGoods(); showToast('下架成功', 'success'); }
function showGoodsDetail(goodsId) {
    const item = loadGoods().find(g => g.id === goodsId);
    if (!item) return;
    showDetailModal('商品详情', `<p><strong>名称：</strong>${item.title}</p><p><strong>价格：</strong>${item.price}元</p><p><strong>描述：</strong>${item.desc}</p><p><strong>卖家：</strong>${item.publisherName}</p><p><strong>状态：</strong>${item.status}</p><p><strong>发布时间：</strong>${new Date(item.time).toLocaleString()}</p>${item.buyer ? `<p><strong>买家：</strong>${item.buyer}</p>` : ''}`);
}

// ========== 失物招领 ==========
function loadLosts() { const data = localStorage.getItem(STORAGE.LOSTS); return data ? JSON.parse(data) : []; }
function saveLosts(losts) { localStorage.setItem(STORAGE.LOSTS, JSON.stringify(losts)); }
function renderLosts(filter = 'all') {
    const container = document.getElementById('lostList');
    if (!container) return;
    let losts = loadLosts();
    if (filter !== 'all') losts = losts.filter(l => l.type === filter);
    if (losts.length === 0) { container.innerHTML = '<div class="empty-msg">✨ 暂无信息，快来发布~</div>'; return; }
    const user = getCurrentUser();
    container.innerHTML = losts.map(item => `
        <div class="lost-item">
            <div class="task-title">${item.type === '拾物' ? '🔍' : '🔔'} ${escapeHtml(item.title)} <span class="task-badge">${item.status}</span></div>
            <div class="task-desc">${escapeHtml(item.content)}</div>
            <div class="task-meta">👤 ${escapeHtml(item.publisherName)} · ${formatTime(item.time)} · 📞 ${escapeHtml(item.contact)}</div>
            <div class="task-actions">
                <button class="btn btn-sm" onclick="contactLostOwner('${item.id}')">联系TA</button>
                <button class="btn btn-sm btn-outline" onclick="showLostDetail('${item.id}')">查看详情</button>
                ${user && user.username === item.publisher ? `<button class="btn btn-sm btn-danger" onclick="deleteLost('${item.id}')">删除</button>` : ''}
                ${item.status === '待认领' && user && user.username !== item.publisher ? `<button class="btn btn-sm btn-outline" onclick="claimLost('${item.id}')">认领</button>` : ''}
            </div>
        </div>
    `).join('');
}
function publishLost() {
    if (!isLogin()) return needLogin();
    const type = document.getElementById('lostType')?.value;
    const title = document.getElementById('lostTitle')?.value.trim();
    const content = document.getElementById('lostContent')?.value.trim();
    const contact = document.getElementById('lostContact')?.value.trim();
    if (!title) { showToast('请填写标题', 'error'); return; }
    if (!content) { showToast('请填写详细内容', 'error'); return; }
    const user = getCurrentUser();
    const losts = loadLosts();
    losts.unshift({ id: Date.now().toString(), type, title, content, contact: contact || '未填写', publisher: user.username, publisherName: user.nickname, publisherId: user.id, time: Date.now(), status: type === '拾物' ? '待认领' : '寻找中', resolver: null });
    saveLosts(losts);
    renderLosts();
    document.getElementById('lostTitle').value = '';
    document.getElementById('lostContent').value = '';
    document.getElementById('lostContact').value = '';
    showToast('发布成功', 'success');
}
function claimLost(lostId) {
    if (!isLogin()) return needLogin();
    const losts = loadLosts();
    const item = losts.find(l => l.id === lostId);
    if (item) { item.status = '已认领'; saveLosts(losts); renderLosts(); showToast(`认领成功！请联系发布者`, 'success'); }
}
function contactLostOwner(lostId) {
    if (!isLogin()) return needLogin();
    const item = loadLosts().find(l => l.id === lostId);
    if (item) showToast(`联系方式：${item.contact}`, 'info');
}
function deleteLost(lostId) { const losts = loadLosts(); saveLosts(losts.filter(l => l.id !== lostId)); renderLosts(); showToast('删除成功', 'success'); }
function showLostDetail(lostId) {
    const item = loadLosts().find(l => l.id === lostId);
    if (!item) return;
    showDetailModal('详细信息', `<p><strong>标题：</strong>${item.title}</p><p><strong>内容：</strong>${item.content}</p><p><strong>发布人：</strong>${item.publisherName}</p><p><strong>联系方式：</strong>${item.contact}</p><p><strong>状态：</strong>${item.status}</p>`);
}

// ========== 学习资料（真实文件上传模拟） ==========
function loadFiles() { const data = localStorage.getItem(STORAGE.FILES); return data ? JSON.parse(data) : []; }
function saveFiles(files) { localStorage.setItem(STORAGE.FILES, JSON.stringify(files)); }
function renderFiles(type = 'all') {
    const container = document.getElementById('fileList');
    if (!container) return;
    let files = loadFiles();
    if (type !== 'all') files = files.filter(f => f.type === type);
    if (files.length === 0) { container.innerHTML = '<div class="empty-msg">✨ 暂无资料，快来上传~</div>'; return; }
    container.innerHTML = files.map(file => `
        <div class="file-item" onclick="downloadFile('${file.id}')">
            <div class="file-info"><div class="file-name">📄 ${escapeHtml(file.name)}</div><div class="file-meta">${escapeHtml(file.size)} · ${escapeHtml(file.type)} · 下载${file.downloadCount}次 · 上传：${escapeHtml(file.publisherName)}</div></div>
            <button class="download-btn" style="background:none;border:none;color:#667eea;cursor:pointer;font-size:16px;" onclick="event.stopPropagation();downloadFile('${file.id}')">⬇️ 下载</button>
        </div>
    `).join('');
}
function uploadRealFile() {
    if (!isLogin()) return needLogin();
    const fileInput = document.getElementById('fileInput');
    if (!fileInput.files || fileInput.files.length === 0) { showToast('请选择文件', 'error'); return; }
    const file = fileInput.files[0];
    let fileName = document.getElementById('uploadName')?.value.trim();
    if (!fileName) fileName = file.name;
    const user = getCurrentUser();
    const files = loadFiles();
    const fileSize = (file.size / 1024 / 1024).toFixed(1) + ' MB';
    let fileType = '其他';
    if (fileName.endsWith('.pdf')) fileType = '文档';
    else if (fileName.endsWith('.doc') || fileName.endsWith('.docx')) fileType = '文档';
    else if (fileName.endsWith('.ppt') || fileName.endsWith('.pptx')) fileType = '课件';
    else if (fileName.endsWith('.zip') || fileName.endsWith('.rar')) fileType = '压缩包';
    files.push({ id: Date.now().toString(), name: fileName, size: fileSize, type: fileType, downloadCount: 0, publisher: user.username, publisherName: user.nickname, time: Date.now() });
    saveFiles(files);
    renderFiles();
    fileInput.value = '';
    document.getElementById('uploadName').value = '';
    showToast(`文件「${fileName}」上传成功！`, 'success');
}
function downloadFile(fileId) {
    const files = loadFiles();
    const file = files.find(f => f.id === fileId);
    if (file) {
        file.downloadCount++;
        saveFiles(files);
        renderFiles();
        showToast(`开始下载：${file.name}（演示模式，实际未存储文件内容）`, 'success');
    } else { showToast('文件不存在', 'error'); }
}

// ========== 个人中心 ==========
function renderProfile() {
    const user = getCurrentUser();
    if (!user) return;
    document.getElementById('nowUser').innerText = user.nickname;
    document.getElementById('userBalance').innerText = user.balance.toFixed(2);
    const tasks = loadTasks().filter(t => t.publisher === user.username);
    const goods = loadGoods().filter(g => g.publisher === user.username);
    const losts = loadLosts().filter(l => l.publisher === user.username);
    const orders = JSON.parse(localStorage.getItem(STORAGE.ORDERS)).filter(o => o.publisher === user.username || o.taker === user.username || o.buyer === user.username);
    document.getElementById('taskCount').innerText = tasks.length;
    document.getElementById('goodsCount').innerText = goods.length;
    document.getElementById('lostCount').innerText = losts.length;
    document.getElementById('orderCount').innerText = orders.length;
    renderOrders();
    renderMyPublish();
}
function renderOrders() {
    const container = document.getElementById('orderList');
    if (!container) return;
    const user = getCurrentUser();
    if (!user) return;
    const orders = JSON.parse(localStorage.getItem(STORAGE.ORDERS)).filter(o => o.publisher === user.username || o.taker === user.username || o.buyer === user.username);
    if (orders.length === 0) { container.innerHTML = '<div class="empty-msg">暂无订单记录</div>'; return; }
    container.innerHTML = orders.map(order => `
        <div class="order-item">
            <div class="task-title">${order.type === '跑腿' ? '🛵' : '💰'} ${escapeHtml(order.title)} | ${order.amount}元</div>
            <div class="task-meta">${order.type === '跑腿' ? `发布人：${order.publisher} · 接单人：${order.taker}` : `卖家：${order.publisher} · 买家：${order.buyer}`}</div>
            <div class="task-meta">状态：${order.status} · ${new Date(order.time).toLocaleString()}</div>
        </div>
    `).join('');
}
function renderMyPublish() {
    const container = document.getElementById('myPublishList');
    if (!container) return;
    const user = getCurrentUser();
    if (!user) return;
    const tasks = loadTasks().filter(t => t.publisher === user.username);
    const goods = loadGoods().filter(g => g.publisher === user.username);
    const losts = loadLosts().filter(l => l.publisher === user.username);
    if (tasks.length === 0 && goods.length === 0 && losts.length === 0) {
        container.innerHTML = '<div class="empty-msg">暂无发布内容</div>';
        return;
    }
    let html = '';
    tasks.forEach(t => { html += `<div class="task-item"><div class="task-title">📦 跑腿：${t.type} | ${t.money}元</div><div class="task-desc">${t.desc}</div><div class="task-meta">状态：${t.status}</div></div>`; });
    goods.forEach(g => { html += `<div class="task-item"><div class="task-title">💰 商品：${g.title} | ${g.price}元</div><div class="task-desc">${g.desc}</div><div class="task-meta">状态：${g.status}</div></div>`; });
    losts.forEach(l => { html += `<div class="task-item"><div class="task-title">🔍 ${l.type}：${l.title}</div><div class="task-desc">${l.content}</div><div class="task-meta">状态：${l.status}</div></div>`; });
    container.innerHTML = html;
}
function rechargeBalance() {
    const amount = parseFloat(prompt('请输入充值金额（元）：', '100'));
    if (!amount || isNaN(amount) || amount <= 0) { showToast('请输入有效金额', 'error'); return; }
    const user = getCurrentUser();
    const users = JSON.parse(localStorage.getItem(STORAGE.USERS));
    const target = users.find(u => u.id === user.id);
    target.balance += amount;
    localStorage.setItem(STORAGE.USERS, JSON.stringify(users));
    setCurrentUser(target);
    renderProfile();
    showToast(`充值成功！余额：${target.balance.toFixed(2)}元`, 'success');
}
function withdrawApply() {
    const user = getCurrentUser();
    if (user.balance <= 0) { showToast('余额不足，无法提现', 'error'); return; }
    const amount = parseFloat(prompt('请输入提现金额（元）：', '10'));
    if (!amount || isNaN(amount) || amount <= 0) { showToast('请输入有效金额', 'error'); return; }
    if (amount > user.balance) { showToast('提现金额不能超过余额', 'error'); return; }
    const users = JSON.parse(localStorage.getItem(STORAGE.USERS));
    const target = users.find(u => u.id === user.id);
    target.balance -= amount;
    localStorage.setItem(STORAGE.USERS, JSON.stringify(users));
    setCurrentUser(target);
    renderProfile();
    showToast(`提现申请已提交！提现金额：${amount}元`, 'success');
}
function editNickname() {
    const newName = prompt('请输入新昵称：', getCurrentUser()?.nickname);
    if (newName && newName.trim()) {
        const user = getCurrentUser();
        const users = JSON.parse(localStorage.getItem(STORAGE.USERS));
        const target = users.find(u => u.id === user.id);
        target.nickname = newName.trim();
        localStorage.setItem(STORAGE.USERS, JSON.stringify(users));
        setCurrentUser(target);
        renderProfile();
        showToast('昵称修改成功', 'success');
    }
}
function editPhone() {
    const newPhone = prompt('请输入新手机号：', getCurrentUser()?.phone);
    if (newPhone && newPhone.trim()) {
        const user = getCurrentUser();
        const users = JSON.parse(localStorage.getItem(STORAGE.USERS));
        const target = users.find(u => u.id === user.id);
        target.phone = newPhone.trim();
        localStorage.setItem(STORAGE.USERS, JSON.stringify(users));
        setCurrentUser(target);
        renderProfile();
        showToast('手机号修改成功', 'success');
    }
}
function modifyPassword() {
    const oldPwd = prompt('请输入原密码：');
    const user = getCurrentUser();
    if (oldPwd !== user.password) { showToast('原密码错误', 'error'); return; }
    const newPwd = prompt('请输入新密码（至少6位）：');
    if (!newPwd || newPwd.length < 6) { showToast('新密码至少6位', 'error'); return; }
    const confirmPwd = prompt('请再次输入新密码：');
    if (newPwd !== confirmPwd) { showToast('两次密码不一致', 'error'); return; }
    const users = JSON.parse(localStorage.getItem(STORAGE.USERS));
    const target = users.find(u => u.id === user.id);
    target.password = newPwd;
    localStorage.setItem(STORAGE.USERS, JSON.stringify(users));
    showToast('密码修改成功，请重新登录', 'success');
    setTimeout(() => logout(), 1500);
}

// ========== 商家中心 ==========
function applySeller() { if (!isLogin()) return needLogin(); showToast('商家入驻申请已提交，审核中（1-2个工作日）', 'success'); }
function sellerManage() { if (!isLogin()) return needLogin(); showDetailModal('商家管理后台', `<p><strong>商品管理</strong></p><p>📖 上架商品：${loadGoods().length}件</p><p>💰 今日收益：0元</p><p>⭐ 店铺评分：5.0</p>`); }
function lookProfit() { if (!isLogin()) return needLogin(); const orders = JSON.parse(localStorage.getItem(STORAGE.ORDERS)); const total = orders.reduce((sum, o) => sum + o.amount, 0); showDetailModal('收益统计', `<p><strong>总收入：</strong>${total}元</p><p><strong>累计订单：</strong>${orders.length}笔</p>`); }

// ========== 消息系统 ==========
function showMessages() {
    if (!isLogin()) return needLogin();
    const user = getCurrentUser();
    const messages = JSON.parse(localStorage.getItem(STORAGE.MESSAGES)).filter(m => m.to === user.username);
    if (messages.length === 0) { showToast('暂无消息', 'info'); return; }
    let html = '';
    messages.forEach(m => { html += `<p><strong>${m.fromName}:</strong> ${m.content}<br><small>${new Date(m.time).toLocaleString()}</small></p><hr>`; });
    showDetailModal('我的消息', html);
}

// ========== 通用 ==========
function showDetailModal(title, content) {
    let modal = document.getElementById('detailModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'detailModal';
        modal.className = 'modal';
        modal.innerHTML = `<div class="modal-content"><h3 id="detailTitle"></h3><div id="detailContent" style="margin:20px 0;line-height:1.6;"></div><div class="modal-buttons"><button class="btn" onclick="closeDetailModal()">关闭</button></div></div>`;
        document.body.appendChild(modal);
    }
    document.getElementById('detailTitle').innerText = title;
    document.getElementById('detailContent').innerHTML = content;
    modal.style.display = 'flex';
}
function closeDetailModal() { const modal = document.getElementById('detailModal'); if (modal) modal.style.display = 'none'; }
function openPopup(id) { const modal = document.getElementById(id); if (modal) modal.style.display = 'flex'; }
function closePopup(id) { const modal = document.getElementById(id); if (modal) modal.style.display = 'none'; }
function showRule() { showDetailModal('平台使用规则', '<p>1. 仅限本校在校学生使用</p><p>2. 所有交易自愿进行，文明互助</p><p>3. 禁止发布虚假、违规信息</p><p>4. 线下交易请注意人身与财产安全</p>'); }
function showProjectInfo(title, content) { showDetailModal(title, `<p>${content}</p>`); }
function showServiceTip(serviceName) { showToast(`请点击导航栏进入相关页面使用${serviceName}服务`, 'info'); }
function filterTasks(status) { const btns = document.querySelectorAll('.filter-bar .filter-btn'); btns.forEach(btn => btn.classList.remove('active')); if (event && event.target) event.target.classList.add('active'); renderTasks(status); }
function filterGoods(category) { const btns = document.querySelectorAll('.filter-bar .filter-btn'); btns.forEach(btn => btn.classList.remove('active')); if (event && event.target) event.target.classList.add('active'); renderGoods(category); }
function filterLosts(type) { const btns = document.querySelectorAll('.filter-bar .filter-btn'); btns.forEach(btn => btn.classList.remove('active')); if (event && event.target) event.target.classList.add('active'); renderLosts(type); }
function filterFiles(type) { const btns = document.querySelectorAll('.filter-bar .filter-btn'); btns.forEach(btn => btn.classList.remove('active')); if (event && event.target) event.target.classList.add('active'); renderFiles(type); }
function escapeHtml(str) { if (!str) return ''; return str.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])); }
function formatTime(timestamp) {
    const diff = Date.now() - timestamp;
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    return `${Math.floor(diff / 86400000)}天前`;
}
function updateNavState() {
    const nav = document.querySelector('.nav');
    if (!nav) return;
    const dynamicItems = nav.querySelectorAll('.dynamic-nav');
    dynamicItems.forEach(item => item.remove());
    if (isLogin()) {
        const user = getCurrentUser();
        const balanceSpan = document.createElement('span'); balanceSpan.className = 'dynamic-nav'; balanceSpan.innerHTML = `💰 ${user.balance.toFixed(2)}元`; nav.appendChild(balanceSpan);
        const msgLink = document.createElement('a'); msgLink.href = 'javascript:showMessages();'; msgLink.innerText = '消息'; msgLink.className = 'dynamic-nav'; nav.appendChild(msgLink);
        const logoutLink = document.createElement('a'); logoutLink.href = 'javascript:logout();'; logoutLink.innerText = '退出'; logoutLink.className = 'dynamic-nav'; nav.appendChild(logoutLink);
    } else {
        const loginLink = document.createElement('a'); loginLink.href = 'login.html'; loginLink.innerText = '登录/注册'; loginLink.className = 'dynamic-nav'; nav.appendChild(loginLink);
    }
}
initData();
window.onload = function() {
    updateNavState();
    if (document.getElementById('taskList')) renderTasks();
    if (document.getElementById('goodsList')) renderGoods();
    if (document.getElementById('lostList')) renderLosts();
    if (document.getElementById('fileList')) renderFiles();
    if (document.getElementById('nowUser')) renderProfile();
    if ((window.location.pathname.includes('user.html') || window.location.pathname.includes('seller.html')) && !isLogin()) {
        setTimeout(() => { window.location.href = 'login.html'; }, 100);
    }
};