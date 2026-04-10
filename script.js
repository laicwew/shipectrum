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
    leftColor: [1, 79, 134],     // Uses sexuality color
    rightColor: [173, 40, 49],
    defaultLetter: 'Ga'
  }
};

const GRAY_COLOR = [209, 209, 209]; // #D1D1D1
const JOKE_COLOR = '#FFBA08';       // Yellow

let isEnglish = false;
let jokeMode = false;

function init() {
  setupNamingMode();
  setupSliders();
  setupLanguageToggle();
  setupFontSelector();
  setupSaveButton();
  updateAll();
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

function setupFontSelector() {
  const fontSelect = document.getElementById('font-select');
  const namingArea = document.getElementById('naming-display');
  
  fontSelect.addEventListener('change', () => {
    namingArea.style.fontFamily = fontSelect.value;
  });
  
  namingArea.style.fontFamily = fontSelect.value;
}

function setupNamingMode() {
  const radios = document.querySelectorAll('input[name="naming-mode"]');
  const individualInputs = document.getElementById('individual-inputs');
  const shipInputs = document.getElementById('ship-inputs');
  const nameA = document.getElementById('name-a');
  const nameB = document.getElementById('name-b');
  const shipName = document.getElementById('ship-name');

  radios.forEach(radio => {
    radio.addEventListener('change', () => {
      if (radio.value === 'individual') {
        individualInputs.classList.remove('hidden');
        shipInputs.classList.add('hidden');
      } else {
        individualInputs.classList.add('hidden');
        shipInputs.classList.remove('hidden');
      }
      updateNamingDisplay();
    });
  });

  [nameA, nameB, shipName].forEach(input => {
    input.addEventListener('input', updateNamingDisplay);
  });
}

function updateNamingDisplay() {
  const mode = document.querySelector('input[name="naming-mode"]:checked').value;
  const display = document.getElementById('naming-display');

  if (jokeMode) {
    if (mode === 'individual') {
      const nameA = document.getElementById('name-a').value || 'A';
      const nameB = document.getElementById('name-b').value || 'B';
      display.textContent = `${nameA} × ${nameB} - JOKE`;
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

  let letterCode = romance.letter + sexuality.letter + toxicity.letter;
  
  if (versatility.checked && versatility.value > 0) {
    letterCode += versatility.value;
  }

  if (mode === 'individual') {
    const nameA = document.getElementById('name-a').value || 'A';
    const nameB = document.getElementById('name-b').value || 'B';
    display.textContent = `${nameA} × ${nameB} - ${letterCode}`;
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
      checkbox.addEventListener('change', () => {
        if (slider) {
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
  const modeLabels = document.querySelectorAll('.mode-selector label');
  
  if (isEnglish) {
    labels[0].textContent = 'Romance';
    labels[1].textContent = 'Sexuality';
    labels[2].textContent = 'Toxicity';
    labels[3].textContent = 'Versatility';
    labels[4].textContent = 'They are a joke and jokes on me';
    modeLabels[0].firstChild.textContent = '';
    modeLabels[0].innerHTML = '<input type="radio" name="naming-mode" value="individual" checked> Individual Mode';
    modeLabels[1].innerHTML = '<input type="radio" name="naming-mode" value="ship"> Ship Mode';
  } else {
    labels[0].textContent = '浪漫属性';
    labels[1].textContent = '性向往度';
    labels[2].textContent = '毒性';
    labels[3].textContent = '可逆性';
    labels[4].textContent = '这玩意就是个笑话而小丑竟是我自己';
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

  if (sliderName === 'versatility') {
    const checkbox = document.querySelector('.slider-group[data-slider="versatility"] .enable-checkbox');
    return { value: sliderPosition, checked: checkbox.checked, sliderName: sliderName };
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

  drawFlag(romance, sexuality, toxicity, versatility);
  updateNamingDisplay();
}

function drawFlag(romance, sexuality, toxicity, versatility) {
  const canvas = document.getElementById('flag-canvas');
  const ctx = canvas.getContext('2d');
  
  const namingArea = document.getElementById('naming-display');
  const namingText = namingArea.textContent;
  const namingFont = namingArea.style.fontFamily || 'Microsoft YaHei';
  
  const width = canvas.width;
  const height = canvas.height;
  const namingHeight = 60;
  const stripeHeight = (height - namingHeight) / 3;
  
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, width, namingHeight);
  
  ctx.fillStyle = 'white';
  ctx.font = `16px ${namingFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(namingText, width / 2, namingHeight / 2);
  
  if (jokeMode) {
    ctx.fillStyle = JOKE_COLOR;
    ctx.fillRect(0, namingHeight, width, height - namingHeight);
    document.getElementById('versatility-bar').style.width = '0';
  } else {
    ctx.fillStyle = romance.color;
    ctx.fillRect(0, namingHeight, width, stripeHeight);
    
    ctx.fillStyle = sexuality.color;
    ctx.fillRect(0, namingHeight + stripeHeight, width, stripeHeight);
    
    ctx.fillStyle = toxicity.color;
    ctx.fillRect(0, namingHeight + stripeHeight * 2, width, stripeHeight);
    
    if (versatility.checked && versatility.value > 0) {
      const barWidth = stripeHeight * (versatility.value / 100);
      ctx.fillStyle = sexuality.color;
      ctx.fillRect(width * 0.25, namingHeight, barWidth, height - namingHeight);
      
      document.getElementById('versatility-bar').style.width = `${barWidth * 0.5}px`;
    } else {
      document.getElementById('versatility-bar').style.width = '0';
    }
    
    drawStar(ctx, romance, width, namingHeight, stripeHeight);
    drawStar(ctx, sexuality, width, namingHeight + stripeHeight, stripeHeight);
    drawStar(ctx, toxicity, width, namingHeight + stripeHeight * 2, stripeHeight);
  }
}

function drawStar(ctx, sliderData, canvasWidth, yOffset, stripeHeight) {
  const checkbox = document.querySelector(`.slider-group[data-slider="${sliderData.sliderName}"] .enable-checkbox`);
  
  if (!checkbox || !checkbox.checked) return;
  
  const starSize = 48;
  const minLeft = 0;
  const maxLeft = canvasWidth - starSize;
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