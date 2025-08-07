// 全局变量
let timer = null;
let seconds = 0;
let isRunning = false;
let studyRecords = [];

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 如果在学习页面，初始化计时器显示
    if (document.getElementById('timer')) {
        updateTimerDisplay();
        loadStudyRecords();
        // 确保添加记录区域存在
        ensureAddRecordArea();
    }
});

// 首页：开始学习按钮
function startStudy() {
    window.location.href = 'study.html';
}

// 计时器功能
function startTimer() {
    if (!isRunning) {
        isRunning = true;
        timer = setInterval(function() {
            seconds++;
            updateTimerDisplay();
        }, 1000);
        
        // 更新按钮状态
        document.getElementById('startBtn').disabled = true;
        document.getElementById('pauseBtn').disabled = false;
        document.getElementById('stopBtn').disabled = false;
    }
}

function pauseTimer() {
    if (isRunning) {
        isRunning = false;
        clearInterval(timer);
        
        // 更新按钮状态
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
        document.getElementById('stopBtn').disabled = false;
    }
}

function stopTimer() {
    isRunning = false;
    clearInterval(timer);
    
    // 如果有学习时间，显示学习总结弹窗
    if (seconds > 0) {
        showStudySummaryModal();
    } else {
        // 如果没有学习时间，直接重置
        resetTimerState();
    }
}

// 重置计时器状态
function resetTimerState() {
    // 重置计时器
    seconds = 0;
    updateTimerDisplay();
    
    // 重置按钮状态
    document.getElementById('startBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
    document.getElementById('stopBtn').disabled = true;
    
    // 清空当前科目
    document.getElementById('currentSubject').value = '';
}

function updateTimerDisplay() {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    const timeString = 
        String(hours).padStart(2, '0') + ':' +
        String(minutes).padStart(2, '0') + ':' +
        String(secs).padStart(2, '0');
    
    const timerElement = document.getElementById('timer');
    if (timerElement) {
        timerElement.textContent = timeString;
    }
}

// 保存当前学习会话
function saveCurrentStudySession() {
    const subject = document.getElementById('currentSubject').value || '未命名科目';
    const duration = formatDuration(seconds);
    const now = new Date();
    const timeString = now.toLocaleString('zh-CN');
    
    const record = {
        id: Date.now(),
        subject: subject,
        duration: duration,
        time: timeString,
        content: `学习了${duration}，专注度很好！`
    };
    
    studyRecords.unshift(record);
    localStorage.setItem('studyRecords', JSON.stringify(studyRecords));
    displayStudyRecords();
    
    // 如果当前显示的是课程表视图，则更新课程表
    if (document.getElementById('scheduleView').style.display === 'block') {
        generateSchedule();
    }
}

// 格式化时长
function formatDuration(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    
    if (hours > 0) {
        return `${hours}小时${minutes}分钟`;
    } else {
        return `${minutes}分钟`;
    }
}

// 添加学习记录
function addStudyRecord() {
    document.getElementById('addRecordModal').style.display = 'block';
}

// 关闭模态框
function closeModal() {
    document.getElementById('addRecordModal').style.display = 'none';
    clearModalForm();
}

// 调整时长数值
function adjustDuration(type, change) {
    const input = document.getElementById(type === 'hours' ? 'recordHours' : 'recordMinutes');
    let currentValue = parseInt(input.value) || 0;
    let newValue = currentValue + change;
    
    if (type === 'hours') {
        newValue = Math.max(0, Math.min(23, newValue));
    } else {
        newValue = Math.max(0, Math.min(59, newValue));
    }
    
    input.value = newValue;
}

// 格式化时长为字符串
function formatDurationFromInputs() {
    const hours = parseInt(document.getElementById('recordHours').value) || 0;
    const minutes = parseInt(document.getElementById('recordMinutes').value) || 0;
    
    if (hours > 0 && minutes > 0) {
        return `${hours}小时${minutes}分钟`;
    } else if (hours > 0) {
        return `${hours}小时`;
    } else {
        return `${minutes}分钟`;
    }
}

// 从时长字符串设置输入值
function setDurationInputs(durationStr) {
    let hours = 0;
    let minutes = 0;
    
    const hourMatch = durationStr.match(/(\d+)小时/);
    if (hourMatch) {
        hours = parseInt(hourMatch[1]);
    }
    
    const minuteMatch = durationStr.match(/(\d+)分钟/);
    if (minuteMatch) {
        minutes = parseInt(minuteMatch[1]);
    }
    
    document.getElementById('recordHours').value = hours;
    document.getElementById('recordMinutes').value = minutes;
}

// 清空模态框表单
function clearModalForm() {
    document.getElementById('recordSubject').value = '';
    document.getElementById('recordHours').value = '0';
    document.getElementById('recordMinutes').value = '30';
    document.getElementById('recordContent').value = '';
}

// 保存记录
function saveRecord() {
    const subject = document.getElementById('recordSubject').value;
    const duration = formatDurationFromInputs();
    const content = document.getElementById('recordContent').value;
    
    if (!subject || !content) {
        alert('请填写学习科目和学习内容！');
        return;
    }
    
    const now = new Date();
    const timeString = now.toLocaleString('zh-CN');
    
    const record = {
        id: Date.now(),
        subject: subject,
        duration: duration,
        time: timeString,
        content: content
    };
    
    studyRecords.unshift(record);
    localStorage.setItem('studyRecords', JSON.stringify(studyRecords));
    displayStudyRecords();
    
    // 如果当前显示的是课程表视图，则更新课程表
    if (document.getElementById('scheduleView').style.display === 'block') {
        generateSchedule();
    }
    
    closeModal();
}

// 加载学习记录
async function loadStudyRecords() {
    try {
        studyRecords = await studyAPI.getStudyRecords();
    } catch (error) {
        console.error('Error loading study records:', error);
        studyRecords = [];
    }
    displayStudyRecords();
}

// 显示学习记录
function displayStudyRecords() {
    const container = document.getElementById('recordsContainer');
    if (!container) return;
    
    // 清空现有记录（保留添加区域）
    const existingRecords = container.querySelectorAll('.record-item');
    existingRecords.forEach(record => record.remove());
    
    // 添加新记录
    studyRecords.forEach(record => {
        const recordElement = createRecordElement(record);
        // 在添加区域之前插入记录
        const addArea = container.querySelector('.add-record-area');
        if (addArea) {
            container.insertBefore(recordElement, addArea);
        } else {
            container.appendChild(recordElement);
        }
    });
    
    // 确保添加区域始终存在且在最后
    ensureAddRecordArea();
}

// 确保添加记录区域始终存在且在最后
function ensureAddRecordArea() {
    const container = document.getElementById('recordsContainer');
    if (!container) return;
    
    let addArea = container.querySelector('.add-record-area');
    if (!addArea) {
        // 创建添加区域
        addArea = document.createElement('div');
        addArea.className = 'add-record-area';
        addArea.onclick = addStudyRecord;
        
        const icon = document.createElement('div');
        icon.className = 'add-record-icon';
        const plusIcon = document.createElement('span');
        plusIcon.className = 'plus-icon';
        plusIcon.textContent = '+';
        icon.appendChild(plusIcon);
        
        const text = document.createElement('div');
        text.className = 'add-record-text';
        text.textContent = '点击添加学习记录';
        
        addArea.appendChild(icon);
        addArea.appendChild(text);
        
        container.appendChild(addArea);
    } else {
        // 确保添加区域在最后
        container.appendChild(addArea);
    }
}

// 创建记录元素
function createRecordElement(record) {
    const div = document.createElement('div');
    div.className = 'record-item';
    div.innerHTML = `
        <div class="record-header">
            <span class="record-subject">${record.subject}</span>
            <span class="record-time">${record.time}</span>
            <span class="record-duration">${record.duration}</span>
        </div>
        <div class="record-content">
            <p>${record.content}</p>
        </div>
        <div class="record-actions">
            <button class="edit-btn" onclick="editRecord(${record.id})">编辑</button>
            <button class="delete-btn" onclick="deleteRecord(${record.id})">删除</button>
        </div>
    `;
    return div;
}

// 编辑记录
async function editRecord(id) {
    // 如果是示例记录，直接填充表单
    if (id === 'sample') {
        document.getElementById('recordSubject').value = '数学';
        setDurationInputs('1小时30分钟');
        document.getElementById('recordContent').value = '今天学习了微积分基础知识，完成了导数练习题...';
        
        // 隐藏示例记录并保存状态
        const sampleRecord = document.querySelector('.record-item.sample');
        if (sampleRecord) {
            sampleRecord.style.display = 'none';
            await studyAPI.setSetting('sampleRecordDeleted', 'true');
        }
        
        // 显示模态框
        document.getElementById('addRecordModal').style.display = 'block';
        return;
    }
    
    const record = studyRecords.find(r => r.id === id);
    if (record) {
        document.getElementById('recordSubject').value = record.subject;
        setDurationInputs(record.duration);
        document.getElementById('recordContent').value = record.content;
        
        // 直接删除原记录（不需要确认）
        studyRecords = studyRecords.filter(r => r.id !== id);
        await studyAPI.deleteStudyRecord(id);
        displayStudyRecords();
        
        // 显示模态框
        document.getElementById('addRecordModal').style.display = 'block';
    }
}

// 检查示例记录状态
async function checkSampleRecordStatus() {
    const sampleDeleted = await studyAPI.getSetting('sampleRecordDeleted');
    if (sampleDeleted === 'true') {
        const sampleRecord = document.querySelector('.record-item.sample');
        if (sampleRecord) {
            sampleRecord.style.display = 'none';
        }
    }
}

// 删除记录
async function deleteRecord(id) {
    if (confirm('确定要删除这条学习记录吗？')) {
        // 如果是示例记录，直接隐藏并保存状态
        if (id === 'sample') {
            const sampleRecord = document.querySelector('.record-item.sample');
            if (sampleRecord) {
                sampleRecord.style.display = 'none';
                await studyAPI.setSetting('sampleRecordDeleted', 'true');
            }
            return;
        }
        
        studyRecords = studyRecords.filter(r => r.id !== id);
        await studyAPI.deleteStudyRecord(id);
        displayStudyRecords();
    }
}

// 点击模态框外部不关闭（已禁用）
// window.onclick = function(event) {
//     const modal = document.getElementById('addRecordModal');
//     if (event.target === modal) {
//         closeModal();
//     }
// }

// 添加留言功能
// 已移除重复的事件绑定，使用HTML中的onclick属性

// 显示课程表视图
function showScheduleView() {
    // 更新侧边栏激活状态
    document.querySelectorAll('.sidebar-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById('daily-schedule').classList.add('active');
    
    // 隐藏每日记录，显示课程表
    document.querySelector('.content-header').style.display = 'none';
    document.getElementById('recordsContainer').style.display = 'none';
    document.getElementById('scheduleView').style.display = 'block';
    
    // 生成课程表
    generateSchedule();
}

// 显示每日记录视图
function showDailyRecords() {
    // 更新侧边栏激活状态
    document.querySelectorAll('.sidebar-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById('current-study').classList.add('active');
    
    // 显示每日记录，隐藏课程表
    document.querySelector('.content-header').style.display = 'flex';
    document.getElementById('recordsContainer').style.display = 'flex';
    document.getElementById('scheduleView').style.display = 'none';
}

// 关闭课程表视图
function closeScheduleView() {
    showDailyRecords();
}

// 生成个人课程表
function generateSchedule() {
    const scheduleContent = document.getElementById('scheduleContent');
    
    // 分析学习记录，生成课程表
    const subjectStats = analyzeStudyRecords();
    
    scheduleContent.innerHTML = `
        <div class="schedule-description">
            <p>📊 基于您的学习记录自动生成的个人课程表</p>
        </div>
        
        <div class="weekly-timeline">
            ${generateWeeklyTimeline()}
        </div>
        
        <div class="schedule-stats">
            ${generateStats(subjectStats)}
        </div>
    `;
}

// 分析学习记录
function analyzeStudyRecords() {
    const stats = {};
    const timeSlotRecords = {}; // 存储时间段对应的学习记录
    let totalTime = 0;
    
    studyRecords.forEach(record => {
        const subject = record.subject;
        if (!stats[subject]) {
            stats[subject] = {
                count: 0,
                totalDuration: 0,
                avgTime: 0
            };
        }
        
        stats[subject].count++;
        // 简单解析时长（假设格式为"X小时Y分钟"或"Y分钟"）
        const duration = parseDuration(record.duration);
        stats[subject].totalDuration += duration;
        totalTime += duration;
        
        // 根据记录时间分配到时间段和星期几
        const timeSlot = getTimeSlotFromRecord(record.time);
        const weekday = getWeekdayFromRecord(record.time);
        if (timeSlot && weekday !== null) {
            const key = `${timeSlot}-${weekday}`; // 组合时间段和星期几作为键
            if (!timeSlotRecords[key]) {
                timeSlotRecords[key] = [];
            }
            timeSlotRecords[key].push({
                subject: subject,
                time: record.time,
                weekday: weekday
            });
        }
    });
    
    // 计算平均时间
    Object.keys(stats).forEach(subject => {
        stats[subject].avgTime = Math.round(stats[subject].totalDuration / stats[subject].count);
    });
    
    return { subjects: stats, totalTime, timeSlotRecords };
}

// 根据记录时间获取星期几（0=周日, 1=周一, ..., 6=周六）
function getWeekdayFromRecord(recordTime) {
    // 解析记录时间，格式如 "2024-08-06 09:00"
    const dateMatch = recordTime.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (!dateMatch) return null;
    
    const year = parseInt(dateMatch[1]);
    const month = parseInt(dateMatch[2]) - 1; // JavaScript月份从0开始
    const day = parseInt(dateMatch[3]);
    
    const date = new Date(year, month, day);
    return date.getDay(); // 0=周日, 1=周一, ..., 6=周六
}

// 根据记录时间获取对应的时间段
function getTimeSlotFromRecord(recordTime) {
    // 解析记录时间，格式如 "2024-08-06 09:00"
    const timeMatch = recordTime.match(/(\d{1,2}):(\d{2})/);
    if (!timeMatch) return null;
    
    const hour = parseInt(timeMatch[1]);
    const minute = parseInt(timeMatch[2]);
    const timeInMinutes = hour * 60 + minute;
    
    // 定义时间段范围
    const timeSlots = [
        { slot: '09:00-10:30', start: 9 * 60, end: 10 * 60 + 30 },
        { slot: '10:45-12:15', start: 10 * 60 + 45, end: 12 * 60 + 15 },
        { slot: '14:00-15:30', start: 14 * 60, end: 15 * 60 + 30 },
        { slot: '15:45-17:15', start: 15 * 60 + 45, end: 17 * 60 + 15 },
        { slot: '19:00-20:30', start: 19 * 60, end: 20 * 60 + 30 },
        { slot: '20:45-22:15', start: 20 * 60 + 45, end: 22 * 60 + 15 }
    ];
    
    // 找到匹配的时间段
    for (const timeSlot of timeSlots) {
        if (timeInMinutes >= timeSlot.start && timeInMinutes <= timeSlot.end) {
            return timeSlot.slot;
        }
    }
    
    return null;
}

// 解析时长字符串为分钟数
function parseDuration(durationStr) {
    let minutes = 0;
    
    // 匹配小时
    const hourMatch = durationStr.match(/(\d+)小时/);
    if (hourMatch) {
        minutes += parseInt(hourMatch[1]) * 60;
    }
    
    // 匹配分钟
    const minuteMatch = durationStr.match(/(\d+)分钟/);
    if (minuteMatch) {
        minutes += parseInt(minuteMatch[1]);
    }
    
    return minutes || 30; // 默认30分钟
}

// 生成周课程表时间轴
function generateWeeklyTimeline() {
    const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    
    // 按星期几分组记录
    const recordsByWeekday = {};
    
    studyRecords.forEach(record => {
        // 支持两种日期格式：2025-8-6 和 2025/8/6
        const dateMatch = record.time.match(/(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/);
        if (dateMatch) {
            const year = parseInt(dateMatch[1]);
            const month = parseInt(dateMatch[2]) - 1; // JavaScript月份从0开始
            const day = parseInt(dateMatch[3]);
            const date = new Date(year, month, day);
            const weekday = date.getDay(); // 0=周日, 1=周一, ..., 6=周六
            
            // 转换为我们的索引（0=周一, 1=周二, ..., 6=周日）
            const dayIndex = weekday === 0 ? 6 : weekday - 1;
            
            if (!recordsByWeekday[dayIndex]) {
                recordsByWeekday[dayIndex] = [];
            }
            recordsByWeekday[dayIndex].push(record);
        }
    });
    
    let html = `
        <div class="timeline-header">
            ${weekdays.map(day => `<div class="day-header">${day}</div>`).join('')}
        </div>
        <div class="timeline-body">
    `;
    
    // 为每一天生成时间轴
    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
        const records = recordsByWeekday[dayIndex] || [];
        
        html += `<div class="day-column">`;
        
        // 按时间排序记录
        records.sort((a, b) => {
            const timeA = extractTimeInMinutes(a.time);
            const timeB = extractTimeInMinutes(b.time);
            return timeA - timeB;
        });
        
        records.forEach(record => {
            const timeInMinutes = extractTimeInMinutes(record.time);
            const duration = parseDuration(record.duration);
            
            // 计算位置和高度（9:00-23:00 = 14小时 = 840分钟）
            const startMinutes = 9 * 60; // 9:00 AM
            const endMinutes = 23 * 60; // 11:00 PM
            const totalMinutes = endMinutes - startMinutes;
            
            if (timeInMinutes >= startMinutes && timeInMinutes <= endMinutes) {
                const topPercent = ((timeInMinutes - startMinutes) / totalMinutes) * 100;
                const heightPercent = Math.min((duration / totalMinutes) * 100, 100 - topPercent);
                
                const timeMatch = record.time.match(/(\d{1,2}:\d{2})/);
                const timeStr = timeMatch ? timeMatch[1] : '';
                
                html += `
                    <div class="timeline-record" style="top: ${topPercent}%; height: ${heightPercent}%;" title="${timeStr} - ${record.subject} (${record.duration})">
                        <div class="record-time-label">${timeStr}</div>
                        <div class="record-subject-label">${record.subject}</div>
                        <div class="record-duration-label">${record.duration}</div>
                    </div>
                `;
            }
        });
        
        html += `</div>`;
    }
    
    html += `</div>`;
    
    if (studyRecords.length === 0) {
        html = '<div class="no-records">📝 还没有学习记录，开始添加您的第一条记录吧！</div>';
    }
    
    return html;
}

// 从时间字符串提取分钟数
function extractTimeInMinutes(timeStr) {
    // 支持多种时间格式：HH:MM:SS, HH:MM, 以及完整的日期时间字符串
    const timeMatch = timeStr.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (timeMatch) {
        const hours = parseInt(timeMatch[1]);
        const minutes = parseInt(timeMatch[2]);
        return hours * 60 + minutes;
    }
    return 0;
}

// 生成学习记录列表（保留作为备用）
function generateRecordsList() {
    if (studyRecords.length === 0) {
        return '<div class="no-records">📝 还没有学习记录，开始添加您的第一条记录吧！</div>';
    }
    
    // 按日期分组记录
    const recordsByDate = {};
    
    studyRecords.forEach(record => {
        const dateMatch = record.time.match(/(\d{4}-\d{1,2}-\d{1,2})/);
        const date = dateMatch ? dateMatch[1] : '未知日期';
        
        if (!recordsByDate[date]) {
            recordsByDate[date] = [];
        }
        recordsByDate[date].push(record);
    });
    
    // 按日期排序（最新的在前）
    const sortedDates = Object.keys(recordsByDate).sort((a, b) => new Date(b) - new Date(a));
    
    let html = '';
    
    sortedDates.forEach(date => {
        const records = recordsByDate[date];
        const dateObj = new Date(date);
        const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        const weekday = weekdays[dateObj.getDay()];
        
        html += `
            <div class="date-group">
                <h3 class="date-header">${date} ${weekday}</h3>
                <div class="date-records">
        `;
        
        // 按时间排序记录
        records.sort((a, b) => {
            const timeA = a.time.match(/(\d{1,2}:\d{2})/);
            const timeB = b.time.match(/(\d{1,2}:\d{2})/);
            if (timeA && timeB) {
                return timeA[1].localeCompare(timeB[1]);
            }
            return 0;
        });
        
        records.forEach(record => {
            const timeMatch = record.time.match(/(\d{1,2}:\d{2})/);
            const time = timeMatch ? timeMatch[1] : '未知时间';
            
            html += `
                <div class="schedule-record-item">
                    <div class="record-time">${time}</div>
                    <div class="record-info">
                        <div class="record-subject">${record.subject}</div>
                        <div class="record-duration">${record.duration}</div>
                        <div class="record-content-preview">${record.content.substring(0, 50)}${record.content.length > 50 ? '...' : ''}</div>
                    </div>
                </div>
            `;
        });
        
        html += `
                </div>
            </div>
        `;
    });
    
    return html;
}

// 生成时间段（保留原函数以防其他地方使用）
function generateTimeSlots(subjectStats) {
    const timeSlots = [
        '09:00-10:30',
        '10:45-12:15',
        '14:00-15:30',
        '15:45-17:15',
        '19:00-20:30',
        '20:45-22:15'
    ];
    
    let html = '';
    
    timeSlots.forEach(timeSlot => {
        html += `<div class="schedule-cell time">${timeSlot}</div>`;
        
        // 为每一天检查是否有对应的学习记录
        for (let day = 0; day < 7; day++) {
            // 转换为正确的星期几格式（1=周一, 2=周二, ..., 0=周日）
            const weekday = day === 6 ? 0 : day + 1; // 转换为 JavaScript Date.getDay() 格式
            const key = `${timeSlot}-${weekday}`;
            const records = subjectStats.timeSlotRecords[key];
            
            if (records && records.length > 0) {
                // 显示该时间段和星期几的第一个记录
                const record = records[0];
                html += `<div class="schedule-cell subject" title="${record.time}">${record.subject}</div>`;
            } else {
                html += `<div class="schedule-cell">-</div>`;
            }
        }
    });
    
    return html;
}

// 生成统计信息
function generateStats(subjectStats) {
    const subjects = Object.keys(subjectStats.subjects);
    let html = '';
    
    // 总学习时间
    html += `
        <div class="stat-card">
            <div class="stat-number">${Math.round(subjectStats.totalTime / 60)}h</div>
            <div class="stat-label">总学习时间</div>
        </div>
    `;
    
    // 学习科目数
    html += `
        <div class="stat-card">
            <div class="stat-number">${subjects.length}</div>
            <div class="stat-label">学习科目</div>
        </div>
    `;
    
    // 学习记录数
    html += `
        <div class="stat-card">
            <div class="stat-number">${studyRecords.length}</div>
            <div class="stat-label">学习记录</div>
        </div>
    `;
    
    // 平均每日学习时间
    const avgDaily = studyRecords.length > 0 ? Math.round(subjectStats.totalTime / 7) : 0;
    html += `
        <div class="stat-card">
            <div class="stat-number">${avgDaily}min</div>
            <div class="stat-label">日均学习</div>
        </div>
    `;
    
    return html;
}

// 共享学习资源功能
function showSharedResources() {
    const modal = document.getElementById('sharedResourcesModal');
    if (modal) {
        modal.style.display = 'block';
        // 加载保存的内容
        loadSharedResourcesContent();
    }
}

function closeSharedResourcesModal() {
    const modal = document.getElementById('sharedResourcesModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

async function loadSharedResourcesContent() {
    const editor = document.getElementById('sharedResourcesEditor');
    
    try {
        const savedContent = await studyAPI.getSharedResources();
        if (savedContent && editor) {
            editor.innerHTML = savedContent;
        }
    } catch (error) {
        console.error('Error loading shared resources:', error);
        showNotification('加载共享资源失败', 'error');
    }
}

async function saveSharedResources() {
    const editor = document.getElementById('sharedResourcesEditor');
    if (editor) {
        const content = editor.innerHTML;
        
        try {
            const success = await studyAPI.saveSharedResources(content);
            
            if (success) {
                showNotification('共享资源已保存到数据库！', 'success');
            } else {
                showNotification('共享资源已保存到本地存储', 'warning');
            }
            
            // 关闭模态框
            closeSharedResourcesModal();
        } catch (error) {
            console.error('Error saving shared resources:', error);
            showNotification('保存共享资源失败', 'error');
        }
    }
}

function formatText(command) {
    document.execCommand(command, false, null);
    document.getElementById('sharedResourcesEditor').focus();
}

function insertLink() {
    const url = prompt('请输入链接地址:');
    if (url) {
        const text = prompt('请输入链接文字:') || url;
        const linkHtml = `<a href="${url}" target="_blank">${text}</a>`;
        document.execCommand('insertHTML', false, linkHtml);
    }
    document.getElementById('sharedResourcesEditor').focus();
}

function clearContent() {
    if (confirm('确定要清空所有内容吗？此操作不可撤销。')) {
        const editor = document.getElementById('sharedResourcesEditor');
        if (editor) {
            editor.innerHTML = `
                <h4>📚 在线学习资源</h4>
                <p>欢迎大家在这里分享有用的学习资源链接！</p>
                <ul>
                    <li><a href="#">示例链接：Khan Academy - 免费在线课程</a></li>
                    <li><a href="#">示例链接：Coursera - 大学课程</a></li>
                </ul>
                <h4>🎥 学习视频推荐</h4>
                <p>分享优质的学习视频资源：</p>
                <ul>
                    <li><a href="#">示例：3Blue1Brown 数学视频</a></li>
                </ul>
                <h4>📝 练习和工具</h4>
                <p>实用的练习网站和学习工具：</p>
                <ul>
                    <li><a href="#">示例：LeetCode 编程练习</a></li>
                </ul>
            `;
        }
    }
}

function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // 添加样式
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : '#2196F3'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        font-weight: 500;
        animation: slideIn 0.3s ease;
    `;
    
    // 添加动画样式
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    // 添加到页面
    document.body.appendChild(notification);
    
    // 3秒后自动移除
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// 通知功能
function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // 添加样式
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000001;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
        max-width: 300px;
        word-wrap: break-word;
    `;
    
    // 根据类型设置颜色
    if (type === 'success') {
        notification.style.background = 'linear-gradient(45deg, #4CAF50, #45a049)';
    } else if (type === 'error') {
        notification.style.background = 'linear-gradient(45deg, #f44336, #d32f2f)';
    } else {
        notification.style.background = 'linear-gradient(45deg, #2196F3, #1976D2)';
    }
    
    // 添加到页面
    document.body.appendChild(notification);
    
    // 显示动画
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // 自动隐藏
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// 学习总结弹窗功能
let currentStudyData = null; // 存储当前学习会话数据

// 显示学习总结弹窗
function showStudySummaryModal() {
    // 保存当前学习会话数据
    const subject = document.getElementById('currentSubject').value || '未命名科目';
    const duration = formatDuration(seconds);
    const now = new Date();
    const timeString = now.toLocaleString('zh-CN');
    
    currentStudyData = {
        id: Date.now(),
        subject: subject,
        duration: duration,
        time: timeString,
        seconds: seconds
    };
    
    // 显示弹窗
    const modal = document.getElementById('studySummaryModal');
    if (modal) {
        modal.classList.add('show');
        // 清空之前的输入
        document.getElementById('studySummaryInput').value = '';
        // 聚焦到输入框
        setTimeout(() => {
            document.getElementById('studySummaryInput').focus();
        }, 100);
    }
}

// 关闭学习总结弹窗
function closeSummaryModal() {
    const modal = document.getElementById('studySummaryModal');
    if (modal) {
        modal.classList.remove('show');
    }
    // 如果用户取消，直接重置计时器状态
    resetTimerState();
    currentStudyData = null;
}

// 保存学习总结并结束
function saveSummaryAndRecord() {
    if (!currentStudyData) return;
    
    const summaryInput = document.getElementById('studySummaryInput');
    let summaryContent = summaryInput.value.trim();
    
    // 如果没有输入内容，使用默认文字
    if (summaryContent === '') {
        summaryContent = '学习效率很高！加油！';
    }
    
    // 创建学习记录
    const record = {
        id: currentStudyData.id,
        subject: currentStudyData.subject,
        duration: currentStudyData.duration,
        time: currentStudyData.time,
        content: summaryContent
    };
    
    // 保存到学习记录
    studyRecords.unshift(record);
    localStorage.setItem('studyRecords', JSON.stringify(studyRecords));
    displayStudyRecords();
    
    // 如果当前显示的是课程表视图，则更新课程表
    if (document.getElementById('scheduleView').style.display === 'block') {
        generateSchedule();
    }
    
    // 关闭弹窗
    const modal = document.getElementById('studySummaryModal');
    if (modal) {
        modal.classList.remove('show');
    }
    
    // 重置计时器状态
    resetTimerState();
    currentStudyData = null;
    
    // 显示成功通知
    showNotification('学习记录已保存！', 'success');
}

// 留言功能
let messages = [];

// 添加留言
async function addMessage() {
    const messageInput = document.getElementById('messageInput');
    const message = messageInput.value.trim();
    
    if (message) {
        try {
            const success = await studyAPI.addMessage(message, 'Anonymous');
            
            messageInput.value = '';
            await loadMessages(); // Reload messages to show the new one
            displayMessages();
            
            if (success) {
                showNotification('留言已添加到共享数据库！', 'success');
            } else {
                showNotification('留言已添加到本地存储', 'warning');
            }
        } catch (error) {
            console.error('Error adding message:', error);
            showNotification('添加留言失败', 'error');
        }
    }
}

// 显示留言弹窗
function showMessagesModal() {
    const modal = document.getElementById('messagesModal');
    if (modal) {
        modal.classList.add('show');
        loadMessages();
        displayMessages();
    }
}

// 关闭留言弹窗
function closeMessagesModal() {
    const modal = document.getElementById('messagesModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

// 加载留言
async function loadMessages() {
    try {
        messages = await studyAPI.getMessages();
    } catch (error) {
        console.error('Error loading messages:', error);
        // Fallback already handled in API client
        messages = [];
    }
}

// 显示留言
function displayMessages() {
    const container = document.getElementById('messagesContainer');
    const noMessages = document.getElementById('noMessages');
    
    if (!container) return;
    
    // 清空现有内容
    container.innerHTML = '';
    
    if (messages.length === 0) {
        // 显示无留言状态
        const noMessagesDiv = document.createElement('div');
        noMessagesDiv.className = 'no-messages';
        noMessagesDiv.innerHTML = `
            <div class="no-messages-icon">💬</div>
            <p>还没有留言，快来分享你的学习感悟吧！</p>
        `;
        container.appendChild(noMessagesDiv);
    } else {
        // 显示留言气泡
        messages.forEach((message, index) => {
            setTimeout(() => {
                const bubble = createMessageBubble(message);
                container.appendChild(bubble);
                
                // 滚动到底部
                container.scrollTop = container.scrollHeight;
            }, index * 200); // 每个气泡延迟200ms出现
        });
    }
}

// 创建留言气泡
function createMessageBubble(message) {
    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    
    bubble.innerHTML = `
        <div class="message-content">${message.content}</div>
        <div class="message-time">${message.time}</div>
    `;
    
    return bubble;
}

// 键盘快捷键
document.addEventListener('keydown', function(event) {
    // 按空格键开始/暂停计时器
    if (event.code === 'Space' && document.getElementById('timer')) {
        event.preventDefault();
        if (isRunning) {
            pauseTimer();
        } else {
            startTimer();
        }
    }
    
    // 按ESC键关闭模态框或课程表视图
    if (event.key === 'Escape') {
        closeModal();
        if (document.getElementById('scheduleView').style.display === 'block') {
            closeScheduleView();
        }
    }
});
