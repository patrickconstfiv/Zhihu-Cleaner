window.ZHIHU_FILTER_DATA = {
  scoring: {
    baseScore: 100,
    idealLength: 30,
    thresholds: {
      low: 50,
      medium: 70,
      high: 90
    },
    weights: {
      high: 50,
      medium: 30,
      low: 10
    }
  },
  positiveKeywords: [
    { text: "我该怎么办", weight: "high" },
    { text: "我该怎么做", weight: "high" },
    { text: "我该怎么处理", weight: "high" },
    { text: "是我的错吗", weight: "high" },
    { text: "是我的问题吗", weight: "high" },
    { text: "怎么过这个槛", weight: "high" },
    { text: "请问一下各位", weight: "high" },


    { text: "我该", weight: "medium" },
    { text: "怎么办", weight: "medium" },
   

    { text: "我", weight: "low" },

  ],
  negativeKeywords: {
    lowSignal: [
      { text: "如何看待", weight: "high" },
      { text: "怎么看待", weight: "high" },
      { text: "你怎么看", weight: "high" },
      { text: "怎样看待", weight: "high" },
      { text: "如何评价", weight: "high" },
      { text: "怎么评价", weight: "high" },
      { text: "如何理解", weight: "high" },
      { text: "怎么理解", weight: "high" },
      { text: "有何看法", weight: "high" },
      { text: "是什么体验", weight: "high" },
      { text: "是一种怎样的体验", weight: "high" },
      { text: "是怎样的体验", weight: "high" },
      { text: "什么水平", weight: "high" },
      { text: "如何反驳", weight: "high" },
      { text: "是什么感觉", weight: "high" },
      { text: "快来看看", weight: "high" },
      { text: "你见过哪些", weight: "high" },
      { text: "你都见过哪些", weight: "high" },
      { text: "你会选哪个", weight: "high" },
      


      { text: "假设", weight: "medium" },
      { text: "真相", weight: "medium" },
      { text: "你因为什么原因", weight: "medium" },
      { text: "大家都说", weight: "medium" },
      { text: "具体什么情况", weight: "medium" },
      { text: "有哪些看似", weight: "medium" },
      { text: "为什么现在", weight: "medium" },
      { text: "为什么很多人", weight: "medium" },
      { text: "为什么这么多人", weight: "medium" },
      { text: "为什么年轻人", weight: "medium" },
      { text: "为什么网上", weight: "medium" },
      { text: "被高估了吗", weight: "medium" },
      { text: "被严重高估了", weight: "medium" },
      { text: "被低估了吗", weight: "medium" },
      { text: "被严重低估了", weight: "medium" },
      { text: "在哪一刻", weight: "medium" },
      { text: "为什么说", weight: "medium" },
      { text: "为什么越来越多", weight: "medium" },
      { text: "快看你", weight: "medium" },
      { text: "有哪些", weight: "medium" },
      { text: "说说你", weight: "medium" },
      { text: "你认为", weight: "medium" },
      { text: "暴露了哪些问题", weight: "medium" },
      { text: "为什么我觉得", weight: "medium" },
      { text: "请说出一个", weight: "medium" },
      { text: "为什么没人提", weight: "medium" },
      { text: "你怎么选", weight: "medium" },
    
   
  
     

   
      { text: "有必要吗", weight: "low" },
      { text: "有意义吗", weight: "low" },
      { text: "怎么看", weight: "low" },  
      { text: "如果", weight: "low" },
      { text: "假如", weight: "low" },
      { text: "推荐", weight: "low" },
      { text: "人生", weight: "low" },
      { text: "活着", weight: "low" },
      { text: "给你", weight: "low" },
      { text: "为何", weight: "low" }
  
    ],
    flamebait: [
      { text: "女拳", weight: "high" },
      { text: "男拳", weight: "high" },
      { text: "觉醒", weight: "high" },
     
      { text: "田园女权", weight: "high" },
      { text: "崇洋媚外", weight: "high" },
      { text: "地域黑", weight: "high" },
      { text: "国男", weight: "high" },
      { text: "国女", weight: "high" },
      { text: "反贼", weight: "high" },
      { text: "粉红", weight: "high" },
      { text: "海狗", weight: "high" },
      { text: "花粉", weight: "high" },

      { text: "凤凰男", weight: "medium" },
       { text: "小仙女", weight: "medium" },
      { text: "普信", weight: "medium" },
      { text: "底层互害", weight: "medium" },
      { text: "国人", weight: "medium" },
      { text: "男女对立", weight: "medium" },
      { text: "还有救吗", weight: "medium" },
      { text: "认知水平", weight: "medium" },
      { text: "低认知", weight: "medium" },
      { text: "有没有可能", weight: "medium" },
      { text: "赢学", weight: "medium" },
      { text: "后来都怎么样了", weight: "medium" },
      

      { text: "躺平", weight: "low" },
      { text: "男人", weight: "low" },
      { text: "女人", weight: "low" },
      { text: "鸿蒙", weight: "low" },
      { text: "小米", weight: "low" },
      { text: "彩礼", weight: "low" }
    ],
    political: [
      { text: "台湾", weight: "high" },
      { text: "俄罗斯", weight: "high" },
      { text: "乌克兰", weight: "high" },
      { text: "伊朗", weight: "high" },
      { text: "以色列", weight: "high" },
      { text: "咱妈", weight: "high" },
     
      { text: "香港", weight: "medium" },
      { text: "美国", weight: "medium" },
      { text: "日本", weight: "medium" },
      { text: "发达国家", weight: "medium" },
      { text: "官媒", weight: "medium" },
      { text: "制裁", weight: "medium" },
      { text: "总统", weight: "medium" },
      { text: "统战价值", weight: "medium" },
      { text: "中国军力", weight: "medium" },
      { text: "俄乌", weight: "medium" },
      { text: "川普", weight: "medium" },
      { text: "特朗普", weight: "medium" },
      { text: "央视", weight: "medium" },
      { text: "美军", weight: "medium" },
      { text: "宏大叙事", weight: "medium" },



      { text: "国家", weight: "low" },
      { text: "国外", weight: "low" },
      { text: "国内", weight: "low" }
    ]
  }
};
