const sliderConfig = {
  romance: {
    leftColor: [244, 140, 6],    // #F48C06 Orange
    rightColor: [255, 175, 204], // #FFAFCC Pink
    leftLetter: 'O',
    rightLetter: 'Pi',
    defaultLetter: 'Ga'
  },
  sexuality: {
    leftColor: [1, 79, 134],     // #014F86 Blue
    rightColor: [173, 40, 49],   // #AD2831 Red
    leftLetter: 'B',
    rightLetter: 'R',
    defaultLetter: 'Ga'
  },
  toxicity: {
    leftColor: [167, 201, 87],   // #A7C957 Green
    rightColor: [60, 9, 108],    // #3C096C Purple
    leftLetter: 'Ge',
    rightLetter: 'Pu',
    defaultLetter: 'Ga'
  },
  versatility: {
    leftColor: [1, 79, 134],
    rightColor: [173, 40, 49],
    defaultLetter: 'Ga'
  },
  symbiosis: {
    leftLetter: 'L',
    rightLetter: 'H',
    defaultLetter: 'Ga'
  },
  exclusivity: {
    leftLetter: '+',
    rightLetter: '()',
    defaultLetter: ''
  }
};

const GRAY_COLOR = [209, 209, 209]; // #D1D1D1
const JOKE_COLOR = '#FFBA08';       // Yellow

let isEnglish = false;
let jokeMode = false;

function init() {
  setupNamingMode();
  setupSliders();
  setupTabs();
  setupLanguageToggle();
  setupFontSelector();
  setupSaveButton();
  setupInfoBar();
  updateAll();
}

function setupTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  const tabList = Array.from(tabBtns).map(btn => btn.dataset.tab);
  const prevBtn = document.getElementById('tab-prev');
  const nextBtn = document.getElementById('tab-next');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;
      setActiveTab(targetTab);
    });
  });

  prevBtn.addEventListener('click', () => {
    const currentIndex = tabList.indexOf(getCurrentTab());
    if (currentIndex === 0) return;
    const prevIndex = (currentIndex - 1 + tabList.length) % tabList.length;
    setActiveTab(tabList[prevIndex]);
  });

  nextBtn.addEventListener('click', () => {
    const currentIndex = tabList.indexOf(getCurrentTab());
    if (currentIndex === tabList.length - 1) return;
    const nextIndex = (currentIndex + 1) % tabList.length;
    setActiveTab(tabList[nextIndex]);
  });

  function getCurrentTab() {
    return document.querySelector('.tab-btn.active').dataset.tab;
  }

  function setActiveTab(targetTab) {
    tabBtns.forEach(b => b.classList.remove('active'));
    const targetBtn = document.querySelector(`.tab-btn[data-tab="${targetTab}"]`);
    if (targetBtn) targetBtn.classList.add('active');

    tabContents.forEach(content => {
      content.classList.toggle('active', content.dataset.content === targetTab);
    });

    const currentIndex = tabList.indexOf(targetTab);
    prevBtn.style.opacity = currentIndex === 0 ? '0.3' : '1';
    nextBtn.style.opacity = currentIndex === tabList.length - 1 ? '0.3' : '1';
  }

  setActiveTab('romance');
}

function setupSaveButton() {
  const saveBtn = document.getElementById('save-btn');
  
  saveBtn.addEventListener('click', () => {
    const canvas = document.getElementById('flag-canvas');
    const link = document.createElement('a');
    link.download = 'flag.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });
}

function setupInfoBar() {
  const infoToggle = document.getElementById('info-toggle');
  const infoBar = document.querySelector('.info-bar');
  
  infoToggle.addEventListener('click', () => {
    infoBar.classList.toggle('expanded');
  });
}

function setupFontSelector() {
  const fontSelect = document.getElementById('font-select');
  const namingArea = document.getElementById('naming-display');
  const body = document.body;
  
  fontSelect.addEventListener('change', () => {
    const font = fontSelect.value;
    body.style.fontFamily = font;
    namingArea.style.fontFamily = font;
    document.querySelectorAll('input, select').forEach(input => input.style.fontFamily = font);
  });
  
  const font = fontSelect.value;
  body.style.fontFamily = font;
  namingArea.style.fontFamily = font;
  document.querySelectorAll('input, select').forEach(input => input.style.fontFamily = font);
}

function setupNamingMode() {
  const radios = document.querySelectorAll('input[name="naming-mode"]');
  const individualInputs = document.getElementById('individual-inputs');
  const shipInputs = document.getElementById('ship-inputs');
  const nameA = document.getElementById('name-a');
  const nameB = document.getElementById('name-b');
  const shipName = document.getElementById('ship-name');

  const updateInputVisibility = () => {
    const checkedRadio = document.querySelector('input[name="naming-mode"]:checked');
    if (checkedRadio && checkedRadio.value === 'individual') {
      individualInputs.classList.remove('hidden');
      shipInputs.classList.add('hidden');
    } else {
      individualInputs.classList.add('hidden');
      shipInputs.classList.remove('hidden');
    }
  };

  radios.forEach(radio => {
    radio.addEventListener('change', () => {
      updateInputVisibility();
      updateNamingDisplay();
    });
  });

  [nameA, nameB, shipName].forEach(input => {
    input.addEventListener('input', updateNamingDisplay);
  });

  const separatorSelect = document.getElementById('separator-select');
  separatorSelect.addEventListener('change', updateNamingDisplay);

  updateInputVisibility();
}

function updateNamingDisplay() {
  const mode = document.querySelector('input[name="naming-mode"]:checked').value;
  const display = document.getElementById('naming-display');
  const separator = document.getElementById('separator-select').value;

  if (jokeMode) {
    if (mode === 'individual') {
      const nameA = document.getElementById('name-a').value || 'A';
      const nameB = document.getElementById('name-b').value || 'B';
      display.textContent = `${nameA} ${separator} ${nameB} - JOKE`;
    } else {
      const name = document.getElementById('ship-name').value || 'ShipName';
      display.textContent = `${name} - JOKE`;
    }
    return;
  }

  const romance = getSliderValue('romance');
  const sexuality = getSliderValue('sexuality');
  const toxicity = getSliderValue('toxicity');
  const versatility = getSliderValue('versatility');
  const symbiosis = getSliderValue('symbiosis');
  const exclusivity = getSliderValue('exclusivity');

  let letterCode = romance.letter + sexuality.letter + toxicity.letter;
  
  if (symbiosis.checked && symbiosis.value > 0) {
    letterCode += symbiosis.letter;
  }
  
  if (versatility.checked && versatility.value > 0) {
    letterCode += versatility.value;
  }

  let prefix = '';
  let suffix = '';
  if (exclusivity.checked) {
    if (exclusivity.value < 50) {
      suffix = '+';
    } else {
      prefix = '(';
      suffix = ')';
    }
  }
  letterCode = prefix + letterCode + suffix;

  if (mode === 'individual') {
    const nameA = document.getElementById('name-a').value || 'A';
    const nameB = document.getElementById('name-b').value || 'B';
    display.textContent = `${nameA} ${separator} ${nameB} - ${letterCode}`;
  } else {
    const name = document.getElementById('ship-name').value || 'ShipName';
    display.textContent = `${name} - ${letterCode}`;
  }
}

function setupSliders() {
  const sliderGroups = document.querySelectorAll('.slider-group');

  sliderGroups.forEach(group => {
    const sliderName = group.dataset.slider;
    const checkbox = group.querySelector('.enable-checkbox');
    const slider = group.querySelector('.slider');

    if (checkbox) {
      if (!checkbox.checked && slider) {
        group.classList.add('disabled');
        slider.disabled = true;
      }

      checkbox.addEventListener('change', () => {
        if (slider) {
          slider.disabled = !checkbox.checked;
          group.classList.toggle('disabled', !checkbox.checked);
        }
        if (sliderName === 'joke') {
          jokeMode = checkbox.checked;
        }
        updateAll();
      });
    }

    if (slider) {
      slider.addEventListener('input', updateAll);
    }
  });
}

function setupLanguageToggle() {
  const btn = document.getElementById('lang-toggle');
  btn.addEventListener('click', () => {
    isEnglish = !isEnglish;
    updateLanguage();
  });
}

function updateLanguage() {
  const labels = document.querySelectorAll('.slider-label');
  const tabBtns = document.querySelectorAll('.tab-btn');
  const modeLabels = document.querySelectorAll('.mode-selector label');
  const langZh = document.querySelector('.lang-zh');
  const langEn = document.querySelector('.lang-en');
  const saveBtn = document.getElementById('save-btn');
  const fontLabel = document.querySelector('.font-label');
  const titleZh = document.querySelector('.title-zh');
  const titleEn = document.querySelector('.title-en');
  const infoToggleZh = document.querySelector('.info-toggle-text-zh');
  const infoToggleEn = document.querySelector('.info-toggle-text-en');
  const infoListZh = document.querySelector('.info-list-zh');
  const infoListEn = document.querySelector('.info-list-en');
  
  if (isEnglish) {
    langZh.classList.remove('active');
    langEn.classList.add('active');
    saveBtn.textContent = 'Save Image';
    fontLabel.textContent = 'Font:';
    titleZh.style.display = 'none';
    titleEn.style.display = 'inline';
    infoToggleZh.style.display = 'none';
    infoToggleEn.style.display = 'inline';
    infoListZh.style.display = 'none';
    infoListEn.style.display = 'inline-block';
    tabBtns[0].textContent = 'Romance';
    tabBtns[1].textContent = 'Sexuality';
    tabBtns[2].textContent = 'Toxicity';
    tabBtns[3].textContent = 'Symbiosis';
    tabBtns[4].textContent = 'Exclusivity';
    labels[0].textContent = 'They are a joke and jokes on me';
    labels[1].textContent = 'Romance';
    labels[2].textContent = 'Sexuality';
    labels[3].textContent = 'Versatility';
    labels[4].textContent = 'Toxicity';
    labels[5].textContent = 'Symbiosis';
    labels[6].textContent = 'Exclusivity';
    modeLabels[0].firstChild.textContent = '';
    modeLabels[0].innerHTML = '<input type="radio" name="naming-mode" value="individual" checked> Individual Mode';
    modeLabels[1].innerHTML = '<input type="radio" name="naming-mode" value="ship"> Ship Mode';
  } else {
    langZh.classList.add('active');
    langEn.classList.remove('active');
    saveBtn.textContent = '保存图片';
    fontLabel.textContent = '字体:';
    titleZh.style.display = 'inline';
    titleEn.style.display = 'none';
    infoToggleZh.style.display = 'inline';
    infoToggleEn.style.display = 'none';
    infoListZh.style.display = 'inline-block';
    infoListEn.style.display = 'none';
    tabBtns[0].textContent = '浪漫性';
    tabBtns[1].textContent = '性吸引';
    tabBtns[2].textContent = '毒性';
    tabBtns[3].textContent = '共生性';
    tabBtns[4].textContent = '排他性';
    labels[0].textContent = '这玩意就是个笑话而小丑竟是我自己';
    labels[1].textContent = '浪漫性';
    labels[2].textContent = '性吸引';
    labels[3].textContent = '可逆性';
    labels[4].textContent = '毒性';
    labels[5].textContent = '共生性';
    labels[6].textContent = '排他性';
    modeLabels[0].innerHTML = '<input type="radio" name="naming-mode" value="individual" checked> 分称模式';
    modeLabels[1].innerHTML = '<input type="radio" name="naming-mode" value="ship"> 合称模式';
  }
}

function interpolateColor(color1, color2, factor) {
  const result = color1.map((c, i) => {
    return Math.round(c + factor * (color2[i] - c));
  });
  return `rgb(${result[0]}, ${result[1]}, ${result[2]})`;
}

function updateStar(starId, stripeId, sliderData, sliderName) {
  const star = document.getElementById(starId);
  const checkbox = document.querySelector(`.slider-group[data-slider="${sliderName}"] .enable-checkbox`);
  
  if (checkbox.checked) {
    const stripe = document.getElementById(stripeId);
    const starSize = 24;
    const minLeft = 0;
    const maxLeft = stripe.offsetWidth - starSize;
    const position = sliderData.sliderPosition / 100;
    const leftPos = minLeft + position * (maxLeft - minLeft);
    star.style.left = `${leftPos}px`;
    star.style.display = 'block';
  } else {
    star.style.display = 'none';
  }
}

function getSliderValue(sliderName) {
  const group = document.querySelector(`.slider-group[data-slider="${sliderName}"]`);
  const checkbox = group.querySelector('.enable-checkbox');
  const slider = group.querySelector('.slider');
  const sliderPosition = parseInt(slider.value);

  if (sliderName === 'versatility' || sliderName === 'symbiosis' || sliderName === 'exclusivity') {
    const config = sliderConfig[sliderName];
    const position = sliderPosition / 100;
    const letter = position < 0.5 ? config.leftLetter : config.rightLetter;
    return { value: sliderPosition, checked: checkbox.checked, sliderName: sliderName, letter: letter };
  }

  const config = sliderConfig[sliderName];
  const position = sliderPosition / 100;
  const letter = position < 0.5 ? config.leftLetter : config.rightLetter;

  if (!checkbox.checked) {
    return { color: 'rgb(209, 209, 209)', letter: 'Ga', sliderPosition: sliderPosition, checked: false, sliderName: sliderName };
  }

  const color = interpolateColor(config.leftColor, config.rightColor, position);
  return { color: color, letter: letter, sliderPosition: sliderPosition, checked: true, sliderName: sliderName };
}

function updateAll() {
  const romance = getSliderValue('romance');
  const sexuality = getSliderValue('sexuality');
  const toxicity = getSliderValue('toxicity');
  const versatility = getSliderValue('versatility');
  const symbiosis = getSliderValue('symbiosis');
  const exclusivity = getSliderValue('exclusivity');

  drawFlag(romance, sexuality, toxicity, versatility, symbiosis, exclusivity);
  updateNamingDisplay();
}

function drawFlag(romance, sexuality, toxicity, versatility, symbiosis, exclusivity) {
  const canvas = document.getElementById('flag-canvas');
  const ctx = canvas.getContext('2d');
  
  const namingArea = document.getElementById('naming-display');
  const namingText = namingArea.textContent;
  const namingFont = namingArea.style.fontFamily || 'Microsoft YaHei';
  
  const width = canvas.width;
  const height = canvas.height;
  const namingHeight = 60;
  const stripeHeight = (height - namingHeight) / 3;
  
  const borderWidth = exclusivity.checked ? Math.min(exclusivity.value / 100 * 15, 15) : 0;
  
  if (borderWidth > 0) {
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, borderWidth, height);
    ctx.fillRect(width - borderWidth, 0, borderWidth, height);
  }
  
  const innerX = borderWidth;
  const innerY = 0;
  const innerWidth = width - borderWidth * 2;
  
  ctx.fillStyle = 'black';
  ctx.fillRect(innerX, innerY, innerWidth, namingHeight);
  
  ctx.fillStyle = 'white';
  ctx.font = `20px ${namingFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(namingText, width / 2, namingHeight / 2);
  
  if (jokeMode) {
    ctx.fillStyle = JOKE_COLOR;
    ctx.fillRect(innerX, innerY + namingHeight, innerWidth, height - namingHeight);
    document.getElementById('versatility-bar').style.width = '0';
  } else {
    const lineWidth = symbiosis.checked ? Math.min((100 - symbiosis.value) / 100 * 5, 5) : 5;
    const lineColor = symbiosis.checked ? 'white' : 'black';
    
    ctx.fillStyle = romance.color;
    ctx.fillRect(innerX, innerY + namingHeight, innerWidth, stripeHeight);
    
    ctx.fillStyle = sexuality.color;
    ctx.fillRect(innerX, innerY + namingHeight + stripeHeight, innerWidth, stripeHeight);
    
    ctx.fillStyle = toxicity.color;
    ctx.fillRect(innerX, innerY + namingHeight + stripeHeight * 2, innerWidth, stripeHeight);
    
    if (versatility.checked && versatility.value > 0) {
      const barWidth = stripeHeight * (versatility.value / 100);
      ctx.fillStyle = sexuality.color;
      ctx.fillRect(width * 0.25, namingHeight, barWidth, height - namingHeight);
      
      document.getElementById('versatility-bar').style.width = `${barWidth * 0.5}px`;
    } else {
      document.getElementById('versatility-bar').style.width = '0';
    }
    
    if (lineWidth > 0) {
      ctx.fillStyle = lineColor;
      ctx.fillRect(innerX, innerY + namingHeight + stripeHeight - lineWidth / 2, innerWidth, lineWidth);
      ctx.fillRect(innerX, innerY + namingHeight + stripeHeight * 2 - lineWidth / 2, innerWidth, lineWidth);
      
      if (versatility.checked && versatility.value > 0) {
        const barWidth = stripeHeight * (versatility.value / 100);
        ctx.fillRect(width * 0.25 - lineWidth / 2, namingHeight, lineWidth, height - namingHeight);
        ctx.fillRect(width * 0.25 + barWidth - lineWidth / 2, namingHeight, lineWidth, height - namingHeight);
      }
    }
    
    drawStar(ctx, romance, width, namingHeight, stripeHeight, borderWidth);
    drawStar(ctx, sexuality, width, namingHeight + stripeHeight, stripeHeight, borderWidth);
    drawStar(ctx, toxicity, width, namingHeight + stripeHeight * 2, stripeHeight, borderWidth);
  }
}

function drawStar(ctx, sliderData, canvasWidth, yOffset, stripeHeight, borderWidth) {
  const checkbox = document.querySelector(`.slider-group[data-slider="${sliderData.sliderName}"] .enable-checkbox`);
  
  if (!checkbox || !checkbox.checked) return;
  
  const starSize = 48;
  const minLeft = borderWidth;
  const maxLeft = canvasWidth - borderWidth - starSize;
  const position = sliderData.sliderPosition / 100;
  const leftPos = minLeft + position * (maxLeft - minLeft);
  
  const centerX = leftPos + starSize / 2;
  const centerY = yOffset + stripeHeight / 2;
  
  ctx.fillStyle = 'white';
  ctx.beginPath();
  const outerRadius = starSize / 2;
  const innerRadius = outerRadius * 0.4;
  
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * 36 - 90) * Math.PI / 180;
    const x = centerX + radius * Math.cos(angle);
    const y = centerY + radius * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

document.addEventListener('DOMContentLoaded', init);