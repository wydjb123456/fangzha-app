const express = require('express');
const axios = require('axios');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// 模拟数据库
let articles = [
  { id: 1, title: '初始文章', category: '案例分析', content: '...', status: 'online' }
];

let quizSessions = {}; // 答题会话及数据统计

// 微信小程序配置
const WX_APPID = 'YOUR_APP_ID';
const WX_APPSECRET = 'YOUR_APP_SECRET';
let wxAccessToken = '';

// 获取微信 AccessToken
async function getWxAccessToken() {
  try {
    const res = await axios.get(`https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${WX_APPID}&secret=${WX_APPSECRET}`);
    wxAccessToken = res.data.access_token;
  } catch (error) {
    console.error('获取 AccessToken 失败', error);
  }
}

// 1. 文章上传/下架接口
app.post('/api/admin/articles', (req, res) => {
  const { title, category, content } = req.body;
  const newArticle = {
    id: Date.now(),
    title,
    category,
    content,
    status: 'online'
  };
  articles.push(newArticle);
  res.json({ success: true, message: '文章上传成功', data: newArticle });
});

app.put('/api/admin/articles/:id/offline', (req, res) => {
  const articleId = parseInt(req.params.id);
  const article = articles.find(a => a.id === articleId);
  if (article) {
    article.status = 'offline';
    res.json({ success: true, message: '文章已下架' });
  } else {
    res.status(404).json({ success: false, message: '文章不存在' });
  }
});

// 2. 发起答题并生成小程序二维码
app.post('/api/admin/quiz/generate-qrcode', async (req, res) => {
  // 生成一个唯一的会话 ID
  const sessionId = `session_${Date.now()}`;
  
  // 初始化该会话的数据统计
  quizSessions[sessionId] = {
    createdAt: new Date(),
    participants: 0,
    results: []
  };

  try {
    if (!wxAccessToken) await getWxAccessToken();

    // 调用微信接口生成无限制小程序码
    // 注意：scene 参数最大32个可见字符
    const wxRes = await axios.post(`https://api.weixin.qq.com/wxa/getwxacodeunlimit?access_token=${wxAccessToken}`, {
      scene: sessionId,
      page: 'pages/dynamic-quiz/index', // 小程序前端接收扫码的页面
      width: 430
    }, { responseType: 'arraybuffer' });

    // 将二维码二进制数据转为 base64 返回给前端展示
    const base64Image = Buffer.from(wxRes.data, 'binary').toString('base64');
    
    res.json({
      success: true,
      sessionId,
      qrcodeUrl: `data:image/jpeg;base64,${base64Image}`
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: '生成二维码失败' });
  }
});

// 3. 后台数据查看（查看特定扫码会话的答题情况）
app.get('/api/admin/quiz/sessions/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const sessionData = quizSessions[sessionId];
  
  if (sessionData) {
    res.json({ success: true, data: sessionData });
  } else {
    res.status(404).json({ success: false, message: '会话不存在' });
  }
});

// 模拟前端用户提交答案（被动触发）
app.post('/api/quiz/submit', (req, res) => {
  const { sessionId, userId, score, answers } = req.body;
  if (quizSessions[sessionId]) {
    quizSessions[sessionId].participants += 1;
    quizSessions[sessionId].results.push({ userId, score, answers });
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, message: '无效的会话' });
  }
});

// 模拟动态获取题目（前端答题时调用的真实接口示例）
// 在真实的场景中，前端的 quizService.ts 应该调用这个接口
app.get('/api/quiz/question', (req, res) => {
  const { sessionId, currentQuestionId, selectedIndex } = req.query;
  
  // 这里可以放入动态题库树逻辑 dynamicQuizTree，根据入参返回下一题
  // 此处仅为示例
  res.json({
    success: true,
    data: {
      id: 1,
      question: '你收到一条短信，说你涉嫌洗钱，要求配合调查。你打算怎么做？',
      options: ['立马拨打短信上的电话核实', '不予理睬并删除短信', '添加对方提供的微信进行沟通']
    }
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});