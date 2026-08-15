export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/knowledge/index',
    'pages/quiz/index',
    'pages/mine/index',
    'pages/result/index',
    'pages/dynamic-quiz/index',
    'pages/ai-detect/index',
    'pages/risk-verify/index',
    'pages/article-detail/index',
    'pages/admin/index',
    'pages/activity-join/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#0F172A',
    navigationBarTitleText: '全民反诈',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#64748B',
    selectedColor: '#8B5CF6',
    backgroundColor: '#0F172A',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页'
      },
      {
        pagePath: 'pages/knowledge/index',
        text: '防骗知识'
      },
      {
        pagePath: 'pages/quiz/index',
        text: '反诈答题'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
})
