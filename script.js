
/**
 * 校园小站 终极修复版
 * 解决跨页面登录状态丢失、首页按钮无点击、鉴权错乱
 * 首页6个核心服务按钮全部绑定交互
 */

// 改用sessionStorage临时存储登录状态，解决页面刷新/跳转登录失效（静态站点最优方案）
const STORAGE_KEY_LOGIN = "site_login_user";
const STORAGE_KEY_USERDB = "site_user_database";

// 初始化账号库，优先读取缓存
function initUserDB(){
    let cache = sessionStorage.getItem(STORAGE_KEY_USERDB);
    if(cache){
        return JSON.parse(cache);
    }else{
        // 默认内置账号
        const initDB = [{"username":"stu001","password":"123456"}];
        sessionStorage.setItem(STORAGE_KEY_USERDB, JSON.stringify(initDB));
        return initDB;
    }
}
let userDatabase = initUserDB();

// 读取当前登录用户
function getLocalLoginUser(){
    return sessionStorage.getItem(STORAGE_KEY_LOGIN) || "";
}
function setLocalLoginUser(username){
    sessionStorage.setItem(STORAGE_KEY_LOGIN, username);
}
function clearLocalLogin(){
    sessionStorage.removeItem(STORAGE_KEY_LOGIN);
}

let currentLoginUser = getLocalLoginUser();

// ===================== 通用工具 =====================
function showMsg(text) {
    alert(text);
}
function openPopup(id) {
    const dom = document.getElementById(id);
    dom && (dom.style.display = "block");
}
function closePopup(id) {
    const dom = document.getElementById(id);
    dom && (dom.style.display = "none");
}

// ===================== 统一鉴权函数（所有页面共用，不会判定错乱） =====================
function isLogin() {
    return getLocalLoginUser() !== "";
}
function needLoginJump() {
    showMsg("您尚未登录，请登录后操作！");
    location.href = "login.html";
}
function logout() {
    clearLocalLogin();
    currentLoginUser = "";
    showMsg("已退出登录");
    location.href = "index.html";
}
function getCurrentUser() {
    return getLocalLoginUser();
}

// ===================== 导航栏登录状态自动刷新 =====================
function refreshNavUserState() {
    const navLinks = document.querySelectorAll(".nav a");
    navLinks.forEach(item => {
        let href = item.getAttribute("href");
        if(href === "login.html" || href === "javascript:logout();"){
            item.remove();
        }
    });
    const navWrap = document.querySelector(".nav");
    if(!navWrap) return;
    if(isLogin()){
        let userA = document.createElement("a");
        userA.innerText = "欢迎："+getCurrentUser();
        navWrap.appendChild(userA);
        let logoutA = document.createElement("a");
        logoutA.href = "javascript:logout();";
        logoutA.innerText = "退出登录";
        navWrap.appendChild(logoutA);
    }else{
        let loginA = document.createElement("a");
        loginA.href = "login.html";
        loginA.innerText = "登录/注册";
        navWrap.appendChild(loginA);
    }
}

// ===================== 登录注册 =====================
function switchTab(type) {
    const tabLogin = document.querySelectorAll(".tab-item")[0];
    const tabReg = document.querySelectorAll(".tab-item")[1];
    const boxLogin = document.getElementById("loginBox");
    const boxReg = document.getElementById("regBox");
    document.getElementById("loginTip").style.display = "none";
    document.getElementById("regTip").style.display = "none";
    if (type === "login") {
        tabLogin.classList.add("active");
        tabReg.classList.remove("active");
        boxLogin.classList.add("active");
        boxReg.classList.remove("active");
    } else {
        tabLogin.classList.remove("active");
        tabReg.classList.add("active");
        boxLogin.classList.remove("active");
        boxReg.classList.add("active");
    }
}

function userLogin() {
    const userName = document.getElementById("loginUser").value.trim();
    const userPwd = document.getElementById("loginPwd").value.trim();
    const tipDom = document.getElementById("loginTip");
    tipDom.style.display = "none";
    if (!userName || !userPwd) {
        tipDom.innerText = "账号密码不能为空！";
        tipDom.style.display = "block";
        return;
    }
    let loginSuccess = false;
    for (let u of userDatabase) {
        if (u.username === userName && u.password === userPwd) {
            loginSuccess = true;
            setLocalLoginUser(userName);
            currentLoginUser = userName;
            break;
        }
    }
    if (loginSuccess) {
        showMsg("登录成功！");
        location.href = "index.html";
    } else {
        tipDom.innerText = "账号或密码错误";
        tipDom.style.display = "block";
    }
}

function userRegister() {
    const regName = document.getElementById("regUser").value.trim();
    const regPwd1 = document.getElementById("regPwd").value.trim();
    const regPwd2 = document.getElementById("regPwd2").value.trim();
    const tipDom = document.getElementById("regTip");
    tipDom.style.display = "none";
    if (!regName || !regPwd1 || !regPwd2) {
        tipDom.innerText = "全部输入框不能为空！";
        tipDom.style.display = "block";
        return;
    }
    if (regPwd1.length < 6) {
        tipDom.innerText = "密码至少6位字符";
        tipDom.style.display = "block";
        return;
    }
    if (regPwd1 !== regPwd2) {
        tipDom.innerText = "两次密码输入不一致";
        tipDom.style.display = "block";
        return;
    }
    for (let u of userDatabase) {
        if (u.username === regName) {
            tipDom.innerText = "账号已存在";
            tipDom.style.display = "block";
            return;
        }
    }
    userDatabase.push({ username: regName, password: regPwd1 });
    sessionStorage.setItem(STORAGE_KEY_USERDB, JSON.stringify(userDatabase));
    showMsg("注册成功，请登录！");
    switchTab("login");
    document.getElementById("regUser").value = "";
    document.getElementById("regPwd").value = "";
    document.getElementById("regPwd2").value = "";
}

// ===================== 首页6个核心服务按钮交互（你截图里无响应按钮全部补齐） =====================
function service_daiqu(){
    if(!isLogin()) return needLoginJump();
    showMsg("代取快递服务：\n可发布取件任务、接单代取，填写楼栋、快递柜编号、报酬金额");
    location.href="service.html";
}
function service_daimai(){
    if(!isLogin()) return needLoginJump();
    showMsg("代买餐食服务：\n下单代购三餐、饮品零食，指定配送宿舍楼");
    location.href="service.html";
}
function service_print(){
    if(!isLogin()) return needLoginJump();
    showMsg("资料打印：\n上传文档、设置黑白/彩印、纸张规格，支持送货上门");
    location.href="resource.html";
}
function service_exchange(){
    if(!isLogin()) return needLoginJump();
    showMsg("闲置交换：\n发布二手书籍、生活用品转卖互换");
    location.href="trade.html";
}
function service_study(){
    if(!isLogin()) return needLoginJump();
    showMsg("学习资料专区：课件、真题、复习笔记下载&上传");
    location.href="resource.html";
}
function service_lost(){
    if(!isLogin()) return needLoginJump();
    showMsg("失物招领：发布遗失/捡拾物品信息");
    location.href="notice.html";
}
function showRule(){
    showMsg("平台使用规则：\n1.仅限本校在校学生使用\n2.线下交易自行核验身份\n3.禁止违规刷单、虚假下单\n4.违规账号永久封禁");
}

// ===================== 跑腿、二手、资料、公告原有交互 =====================
function submitTask() {
    if (!isLogin()) return needLoginJump();
    const type = document.getElementById("taskType").value;
    const money = document.getElementById("taskMoney").value.trim();
    const desc = document.getElementById("taskDesc").value.trim();
    const tip = document.getElementById("taskTip");
    tip.style.display = "none";
    if (!money || !desc) {
        tip.innerText = "请填写报酬和任务描述！";
        tip.style.display = "block";
        return;
    }
    const taskList = document.getElementById("taskList");
    const newItem = document.createElement("div");
    newItem.className = "task-item";
    newItem.innerHTML = `<p>任务类型：${type} | 报酬：${money}</p><p>任务描述：${desc}</p><button class="btn btn-sm" onclick="takeTask()">立即接单</button>`;
    taskList.insertBefore(newItem, taskList.firstChild);
    document.getElementById("taskForm").reset();
    showMsg("任务发布成功");
}
function takeTask() {
    if (!isLogin()) return needLoginJump();
    showMsg("接单成功，请线下联系发布者完成服务结算");
}
function publishGoods() {
    if (!isLogin()) return needLoginJump();
    const content = document.getElementById("goodsInput").value.trim();
    const tip = document.getElementById("goodsTip");
    tip.style.display = "none";
    if (!content) {
        tip.innerText = "请填写物品信息！";
        tip.style.display = "block";
        return;
    }
    const goodsList = document.getElementById("goodsList");
    const newItem = document.createElement("div");
    newItem.className = "goods-item";
    newItem.innerHTML = `<p>${content}</p><button class="btn btn-sm" onclick="chatSeller()">咨询卖家</button>`;
    goodsList.appendChild(newItem);
    document.getElementById("goodsInput").value = "";
    showMsg("物品发布成功");
}
function chatSeller() {
    if (!isLogin()) return needLoginJump();
    showMsg("已发起私信咨询，请等待卖家回复");
}
function uploadFile() {
    if (!isLogin()) return needLoginJump();
    const fileName = document.getElementById("uploadName").value.trim();
    if (!fileName) return showMsg("请填写资料名称");
    const fileList = document.getElementById("fileList");
    const newItem = document.createElement("div");
    newItem.className = "file-item";
    newItem.innerText = fileName;
    newItem.onclick = () => downloadFile(fileName);
    fileList.appendChild(newItem);
    document.getElementById("uploadName").value = "";
    showMsg("资料上传成功，全站用户可下载");
}
function downloadFile(name) {
    showMsg(`开始下载文件：${name}`);
}
function publishLost() {
    if (!isLogin()) return needLoginJump();
    const content = document.getElementById("lostInput").value.trim();
    const tip = document.getElementById("lostTip");
    tip.style.display = "none";
    if (!content) {
        tip.innerText = "请填写招领/失物详情！";
        tip.style.display = "block";
        return;
    }
    const lostList = document.getElementById("lostList");
    const newItem = document.createElement("div");
    newItem.className = "msg-item";
    newItem.innerHTML = `<p>${content}</p><button class="btn btn-sm" onclick="contactUser()">联系对方</button>`;
    lostList.appendChild(newItem);
    document.getElementById("lostInput").value = "";
    showMsg("招领信息发布完成");
}
function contactUser() {
    if (!isLogin()) return needLoginJump();
    showMsg("已获取发布者预留联系方式，可线下沟通");
}
function showProjectInfo(title, content) {
    showMsg(`${title}\n${content}`);
}

// ===================== 个人中心全套按钮交互 =====================
function myOrder() {
    if (!isLogin()) return needLoginJump();
    showMsg("=== 我的订单列表 ===\n1.我发布的跑腿订单\n2.我接单完成的订单\n3.历史已完结订单\n可筛选：全部/待接单/进行中/已完成");
}
function myPublish() {
    if (!isLogin()) return needLoginJump();
    showMsg("=== 我的全部发布内容 ===\n✅跑腿任务\n✅二手闲置商品\n✅失物招领/报修公告\n支持编辑、下架、删除自己发布的内容");
}
function queryBalanceDetail() {
    if (!isLogin()) return needLoginJump();
    showMsg("=== 资产收支明细 ===\n收入：接单佣金、买家付款\n支出：下单跑腿、平台服务费\n当前余额：0.00元");
}
function withdrawApply() {
    if (!isLogin()) return needLoginJump();
    showMsg("提现功能：\n最低提现金额1元\n提现T+1到账校园钱包/微信\n当前余额不足，无法发起提现");
}
function editUserInfo() {
    if (!isLogin()) return needLoginJump();
    showMsg("个人资料编辑页：\n可修改昵称、联系手机号、宿舍楼栋、绑定学号");
}
function modifyPwd() {
    if (!isLogin()) return needLoginJump();
    showMsg("修改密码：\n验证原密码 → 设置新密码 → 二次确认，保存后重新登录");
}
function bindStuId() {
    if (!isLogin()) return needLoginJump();
    showMsg("学号绑定：\n填写本人在校学号+姓名，后台核验后完成实名认证，解锁全部完整功能");
}

// ===================== 商家中心交互 =====================
function applySeller() {
    if (!isLogin()) return needLoginJump();
    showMsg("商家入驻申请已提交：等待平台管理员审核，1-2个工作日反馈结果");
}
function sellerManage() {
    if (!isLogin()) return needLoginJump();
    showMsg("商家后台：商品上架/下架、服务定价、订单处理、售后回复");
}
function lookProfit() {
    if (!isLogin()) return needLoginJump();
    showMsg("商家收益统计：订单总量、总收入、平台佣金、可提现金额明细");
}

// ===================== 页面全局初始化 =====================
window.onload = function () {
    refreshNavUserState();
    const userDom = document.getElementById("nowUser");
    if (userDom) userDom.innerText = getCurrentUser();
    const pagePath = location.pathname;
    if (pagePath.includes("user.html") || pagePath.includes("seller.html")) {
        if (!isLogin()) needLoginJump();
    }
}