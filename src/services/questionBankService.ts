import Taro from '@tarojs/taro';

export interface BankQuestion {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  tags: string[]; // e.g., ['老人', '保健品', '刷单', '学生']
}

const STORAGE_KEY = 'local_question_bank';

const SEED_QUESTIONS: BankQuestion[] = [
  {
    id: 'seed_1',
    question: '如果您是退休在家、平时关注养生保健的老人，有人向您推销“包治百病”的神药并要求高额预付，您该怎么办？',
    options: ['既然包治百病，赶紧买点试试', '先买少量给老伴试试', '坚决不买，并向子女或警方反馈', '向邻居推荐一起买'],
    answer: 2,
    explanation: '针对老年人的“神药”诈骗非常普遍。记住：生病请去正规医院，凡是推销“特效药”且价格不菲的，多为骗局。',
    tags: ['老人', '保健品', '养生']
  },
  {
    id: 'seed_2',
    question: '作为一名大学生，您在寻找兼职时看到“高薪试衣员”、“刷单兼职”且不需要面试，您认为：',
    options: ['运气真好，赶紧报名', '先交纳入职保证金再说', '这是典型的网络诈骗陷阱', '先干两天看看发不发工资'],
    answer: 2,
    explanation: '大学生是兼职诈骗的高发群体。任何要求先交费、先垫资的“高薪兼职”都是诈骗。',
    tags: ['学生', '兼职', '刷单']
  },
  {
    id: 'seed_3',
    question: '单身青年在交友软件结识了完美恋人，对方自称是金融高管并带你操作虚拟货币，你应当：',
    options: ['爱她就要相信她，跟她投资', '先投入几千块钱试水', '意识到这是“杀猪盘”，果断拉黑', '把积蓄全部投入，实现财务自由'],
    answer: 2,
    explanation: '“杀猪盘”诈骗往往先建立恋爱关系再诱导投资。记住：素未谋面的“恋人”带你理财，100%是诈骗。',
    tags: ['单身', '交友', '投资', '杀猪盘']
  },
  {
    id: 'seed_4',
    question: '在校学生收到“注销校园贷、影响征信”的电话，要求你把钱转到“清算账户”，你应该：',
    options: ['害怕影响征信，赶紧操作', '把银行卡密码告诉对方', '不信、不转账，并联系辅导员', '向同学借钱配合对方'],
    answer: 2,
    explanation: '所谓的“注销校园贷”会影响征信全是谎言，公检法和银行没有所谓的“清算账户”。',
    tags: ['学生', '征信', '校园贷']
  }
];

export const questionBankService = {
  getQuestions: (): BankQuestion[] => {
    try {
      const data = Taro.getStorageSync(STORAGE_KEY);
      const questions = data ? JSON.parse(data) : [];
      // 如果本地没有题目，则初始化种子题目
      if (questions.length === 0) {
        Taro.setStorageSync(STORAGE_KEY, JSON.stringify(SEED_QUESTIONS));
        return SEED_QUESTIONS;
      }
      return questions;
    } catch (e) {
      return SEED_QUESTIONS;
    }
  },

  saveQuestions: (questions: BankQuestion[]) => {
    Taro.setStorageSync(STORAGE_KEY, JSON.stringify(questions));
  },

  addQuestion: (q: Omit<BankQuestion, 'id'>) => {
    const questions = questionBankService.getQuestions();
    const newQ: BankQuestion = {
      ...q,
      id: `qb_${Date.now()}_${Math.floor(Math.random() * 1000)}`
    };
    questions.push(newQ);
    questionBankService.saveQuestions(questions);
    return newQ;
  },

  updateQuestion: (id: string, q: Partial<BankQuestion>) => {
    const questions = questionBankService.getQuestions();
    const index = questions.findIndex(item => item.id === id);
    if (index > -1) {
      questions[index] = { ...questions[index], ...q };
      questionBankService.saveQuestions(questions);
      return true;
    }
    return false;
  },

  deleteQuestion: (id: string) => {
    const questions = questionBankService.getQuestions();
    const filtered = questions.filter(item => item.id !== id);
    questionBankService.saveQuestions(filtered);
  },

  // 简单的标签匹配逻辑
  getMatchedQuestions: (userInfo: any, count: number = 3): BankQuestion[] => {
    const questions = questionBankService.getQuestions();
    if (questions.length === 0) return [];

    // 简单根据用户的某些特征词进行匹配
    const userStr = JSON.stringify(userInfo).toLowerCase();
    
    // 给题目打分
    const scoredQuestions = questions.map(q => {
      let score = 0;
      q.tags.forEach(tag => {
        if (userStr.includes(tag.toLowerCase())) {
          score += 10;
        }
      });
      // 随机扰动，避免总是出同样的题
      score += Math.random();
      return { q, score };
    });

    // 排序并取前 N 个
    scoredQuestions.sort((a, b) => b.score - a.score);
    return scoredQuestions.slice(0, count).map(item => item.q);
  }
};
