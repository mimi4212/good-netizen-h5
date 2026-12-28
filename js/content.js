/* 关卡、评分与称号配置：调整文案或分值只需改这里 */
window.H5_CONTENT = {
  dims: ['辨谣', '防骗', '文明', '护密', '法治'],

  levels: [
    { id: 'l1', name: '谣言迷雾', dim: '辨谣', max: 20 },
    { id: 'l2', name: '诈骗来电', dim: '防骗', max: 20 },
    { id: 'l3', name: '键盘风暴', dim: '文明', max: 20 },
    { id: 'l4', name: '隐私迷宫', dim: '护密', max: 20 },
    { id: 'l5', name: 'AI 与法治', dim: '法治', max: 20 }
  ],

  l3: {
    correct: ['a', 'd'],
    each: 10
  },

  l4: {
    each: 4,
    items: [
      { key: 'album', need: true },
      { key: 'location', need: true },
      { key: 'contacts', need: false },
      { key: 'sms', need: false },
      { key: 'mic', need: false }
    ]
  },

  l5: {
    each: 5,
    items: [
      { key: 'a', ans: 1 },
      { key: 'b', ans: 0 },
      { key: 'c', ans: 1 },
      { key: 'd', ans: 0 }
    ]
  },

  tiers: [
    { min: 90, title: '清朗守护者', desc: '眼明心亮，你已经是校园里的清朗守护者。' },
    { min: 70, title: '校园好网民', desc: '辨识在线，再补上几处细节就更稳了。' },
    { min: 50, title: '网络文明新秀', desc: '基本盘不错，有些坑还要多留个心眼。' },
    { min: 0, title: '冲浪新手', desc: '网络套路有点多，回看解析再来一次。' }
  ]
};
