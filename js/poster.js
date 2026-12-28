/* 成绩分享海报：Canvas 750 x 1200 绘制，返回 PNG dataURL */
(function () {
  'use strict';

  var W = 750;
  var H = 1200;
  var FONT = '"PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif';

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function render(data) {
    var c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    var g = c.getContext('2d');

    /* 背景 */
    var bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0a2a38');
    bg.addColorStop(0.55, '#051821');
    bg.addColorStop(1, '#04121a');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    var gl1 = g.createRadialGradient(110, 60, 10, 110, 60, 520);
    gl1.addColorStop(0, 'rgba(62,230,176,0.26)');
    gl1.addColorStop(1, 'rgba(62,230,176,0)');
    g.fillStyle = gl1;
    g.fillRect(0, 0, W, 700);

    var gl2 = g.createRadialGradient(680, 1120, 10, 680, 1120, 560);
    gl2.addColorStop(0, 'rgba(56,189,248,0.22)');
    gl2.addColorStop(1, 'rgba(56,189,248,0)');
    g.fillStyle = gl2;
    g.fillRect(0, 500, W, 700);

    /* 装饰圆环 */
    g.save();
    g.strokeStyle = 'rgba(255,255,255,0.07)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(375, 150, 190, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([4, 12]);
    g.beginPath();
    g.arc(375, 150, 222, 0, Math.PI * 2);
    g.stroke();
    g.restore();

    /* 顶部标签 */
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    roundRect(g, 245, 42, 260, 46, 23);
    g.fillStyle = 'rgba(255,255,255,0.06)';
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.2)';
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = 'rgba(224,241,246,0.78)';
    g.font = '500 21px ' + FONT;
    g.fillText('网创梦工厂 · 互动 H5', 375, 66);

    /* 盾牌徽章 */
    var grad = g.createLinearGradient(300, 100, 450, 210);
    grad.addColorStop(0, '#3ee6b0');
    grad.addColorStop(1, '#38bdf8');
    g.save();
    g.translate(375, 152);
    g.scale(0.82, 0.82);
    g.beginPath();
    g.moveTo(0, -54);
    g.lineTo(46, -37);
    g.lineTo(46, 0);
    g.bezierCurveTo(46, 29, 25, 50, 0, 60);
    g.bezierCurveTo(-25, 50, -46, 29, -46, 0);
    g.lineTo(-46, -37);
    g.closePath();
    g.fillStyle = 'rgba(62,230,176,0.1)';
    g.fill();
    g.strokeStyle = grad;
    g.lineWidth = 6;
    g.lineJoin = 'round';
    g.stroke();
    g.beginPath();
    g.moveTo(-20, 1);
    g.lineTo(-5, 16);
    g.lineTo(25, -17);
    g.strokeStyle = grad;
    g.lineWidth = 9;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.stroke();
    g.restore();

    /* 标题 */
    var titleGrad = g.createLinearGradient(0, 250, 0, 315);
    titleGrad.addColorStop(0, '#ffffff');
    titleGrad.addColorStop(1, '#a8f3dd');
    g.fillStyle = titleGrad;
    g.font = '800 62px ' + FONT;
    g.fillText('争做校园好网民', 375, 286);

    g.fillStyle = '#8fe6cf';
    g.font = '500 23px ' + FONT;
    g.fillText('五 关 闯 关 · 清 朗 守 护 行 动', 375, 342);

    /* 分数 */
    g.fillStyle = 'rgba(224,241,246,0.62)';
    g.font = '500 22px ' + FONT;
    g.fillText('清 朗 值', 375, 414);

    var scoreGrad = g.createLinearGradient(0, 440, 0, 570);
    scoreGrad.addColorStop(0, '#6ff2c8');
    scoreGrad.addColorStop(1, '#5fd0ff');
    g.fillStyle = scoreGrad;
    g.font = '800 150px ' + FONT;
    var scoreText = String(data.score);
    g.fillText(scoreText, 375 - 34, 508);
    var sw = g.measureText(scoreText).width;
    g.fillStyle = 'rgba(224,241,246,0.55)';
    g.font = '600 32px ' + FONT;
    g.textAlign = 'left';
    g.fillText('/ 100', 375 - 34 + sw / 2 + 14, 548);
    g.textAlign = 'center';

    /* 称号 */
    var tierGrad = g.createLinearGradient(0, 595, 0, 655);
    tierGrad.addColorStop(0, '#ffffff');
    tierGrad.addColorStop(1, '#b6f5e2');
    g.fillStyle = tierGrad;
    g.font = '800 50px ' + FONT;
    g.fillText(data.tier.title, 375, 624);

    var desc = data.tier.desc;
    var fs = 24;
    g.font = '500 ' + fs + 'px ' + FONT;
    while (g.measureText(desc).width > 640 && fs > 16) {
      fs -= 1;
      g.font = '500 ' + fs + 'px ' + FONT;
    }
    g.fillStyle = 'rgba(224,241,246,0.72)';
    g.fillText(desc, 375, 678);

    /* 分隔线 */
    g.strokeStyle = 'rgba(255,255,255,0.1)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(90, 718);
    g.lineTo(660, 718);
    g.stroke();

    /* 五维得分条 */
    var dims = data.dims;
    var scores = data.scores;
    var barGrad = g.createLinearGradient(180, 0, 600, 0);
    barGrad.addColorStop(0, '#3ee6b0');
    barGrad.addColorStop(1, '#38bdf8');

    for (var i = 0; i < dims.length; i++) {
      var y = 762 + i * 54;
      var v = Math.max(0, Math.min(20, scores[i] || 0));
      g.textAlign = 'left';
      g.fillStyle = '#dceff4';
      g.font = '600 24px ' + FONT;
      g.fillText(dims[i], 82, y);

      roundRect(g, 180, y - 8, 420, 16, 8);
      g.fillStyle = 'rgba(255,255,255,0.1)';
      g.fill();

      if (v > 0) {
        roundRect(g, 180, y - 8, Math.max(16, 420 * v / 20), 16, 8);
        g.fillStyle = barGrad;
        g.fill();
      }

      g.textAlign = 'right';
      g.fillStyle = 'rgba(224,241,246,0.66)';
      g.font = '500 22px ' + FONT;
      g.fillText(v + ' / 20', 670, y);
    }

    /* 底部口号 */
    g.strokeStyle = 'rgba(255,255,255,0.1)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(90, 1016);
    g.lineTo(660, 1016);
    g.stroke();

    g.textAlign = 'center';
    g.fillStyle = '#eaf7fb';
    g.font = '700 30px ' + FONT;
    g.fillText('争做校园好网民 · 汇聚网络正能量', 375, 1060);

    g.fillStyle = 'rgba(224,241,246,0.62)';
    g.font = '500 22px ' + FONT;
    g.fillText('辨谣 · 防骗 · 文明 · 护密 · 法治', 375, 1108);

    g.fillStyle = 'rgba(224,241,246,0.4)';
    g.font = '500 19px ' + FONT;
    g.fillText('网创梦工厂 · 校园好网民互动答题', 375, 1154);

    return c.toDataURL('image/png');
  }

  window.H5Poster = { render: render };
})();
