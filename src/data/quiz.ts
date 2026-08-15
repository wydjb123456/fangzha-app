export const quizQuestions = [
  {
    id: 1,
    text: '您在社交软件上认识的“高颜值”网友，非常懂你，最近TA说带你一起投资赚大钱，您会？',
    options: [
      { text: '觉得遇到了真爱，跟着一起投资试试', risk: 'romance' },
      { text: '警惕，这是典型的“杀猪盘”，直接拉黑', risk: 'none' }
    ]
  },
  {
    id: 2,
    text: '您收到一条短信：“您的快递包裹破损，请点击链接 www.xxx.com 联系客服理赔”，您会？',
    options: [
      { text: '马上点击链接查看怎么理赔', risk: 'phishing' },
      { text: '忽略短信，打开官方购物APP查看物流或联系官方客服', risk: 'none' }
    ]
  },
  {
    id: 3,
    text: '遇到自称是“公检法”机关的人打电话，说你涉嫌洗钱，要求你把钱转入“安全账户”配合调查，你会？',
    options: [
      { text: '非常害怕，为了自证清白立刻转账', risk: 'impersonation' },
      { text: '立刻挂断，并拨打110报警核实', risk: 'none' }
    ]
  },
  {
    id: 4,
    text: '您平时会在微信群或QQ群里看到“点赞、刷单、做任务返利”的兼职信息，您会尝试吗？',
    options: [
      { text: '会，觉得反正闲着也是闲着，能赚一点是一点', risk: 'brushing' },
      { text: '绝对不会，知道这是诈骗', risk: 'none' }
    ]
  }
];
