const MAZE_SIZE = 25;
const CELL_SIZE = 30;
const BASE_VISION = 3;
const API_URL = 'http://localhost/maze_game/get_question.php';
const ADMIN_URL = 'http://localhost/maze_game/admin_insert_question.php';

let gameState = 'menu';
let player = { x: 1, y: 1 };
let maze = [];
let revealed = {};
let torches = 3;
let torchActive = false;
let keys = 0;
let coins = 0;
let score = 0;
let level = 1;
let items = [];
let enemies = [];
let lives = 3;
let showQuestion = false;
let currentQuestion = null;
let selectedAnswer = '';
let visitedCells = new Set();
let showLevelUpPrompt = false;
let torchTimeout = null;
let hasChosenToStay = false;
let selectedCharacter = null;
let chestItem = null;
let chestAnimationTimeout = null;
let feedbackMessage = null;
let feedbackTimeout = null;
let showShop = false;
let notification = null;
let notificationTimeout = null;
let showRulesModal = false;
let showExitPrompt = false;
let isRefreshAttempt = false;

// Cache untuk pertanyaan Level 1 agar mempercepat akses
const level1QuestionsCache = [
  {
    level: 1,
    question: "What is the synonym of 'fast'?",
    answer: "Quick",
    options: ["Quick", "Slow", "Big", "Cold"],
    type: "vocabulary"
  },
  {
    level: 1,
    question: "Choose the correct sentence:",
    answer: "He runs every morning.",
    options: ["He run every morning.", "He runs every morning.", "He running every morning.", "He runs every mornings."],
    type: "grammar"
  },
  {
    level: 1,
    question: "Read: 'Lisa has a pet cat named Luna.' What is the name of Lisa's pet?",
    answer: "Luna",
    options: ["Max", "Luna", "Bella", "Rocky"],
    type: "reading"
  },
  {
    level: 1,
    question: "What is the synonym of 'small'?",
    answer: "Little",
    options: ["Little", "Large", "Tall", "Heavy"],
    type: "vocabulary"
  },
  {
    level: 1,
    question: "What does the word 'book' mean?",
    answer: "Something to read",
    options: ["Something to read", "Something to eat", "Something to wear", "Something to play"],
    type: "vocabulary"
  },
  {
    level: 1,
    question: "What is the opposite of 'up'?",
    answer: "Down",
    options: ["Left", "Down", "Right", "High"],
    type: "vocabulary"
  },
  {
    level: 1,
    question: "What is the synonym of 'good'?",
    answer: "Nice",
    options: ["Nice", "Bad", "Sad", "Slow"],
    type: "vocabulary"
  },
  {
    level: 1,
    question: "What does the word 'run' mean?",
    answer: "Move quickly with legs",
    options: ["Move quickly with legs", "Sit still", "Eat slowly", "Read a book"],
    type: "vocabulary"
  },
  {
    level: 1,
    question: "Choose the correct sentence:",
    answer: "She likes to sing.",
    options: ["She like to sing.", "She likes to sing.", "She liking to sing.", "She likes to sings."],
    type: "grammar"
  },
  {
    level: 1,
    question: "Which sentence is correct?",
    answer: "I have two cats.",
    options: ["I has two cats.", "I have two cats.", "I having two cats.", "I have two cat."],
    type: "grammar"
  },
  {
    level: 1,
    question: "Choose the correct sentence:",
    answer: "We go to school.",
    options: ["We goes to school.", "We go to school.", "We going to school.", "We go to schools."],
    type: "grammar"
  },
  {
    level: 1,
    question: "Which sentence is correct?",
    answer: "He is my friend.",
    options: ["He are my friend.", "He is my friend.", "He my friend.", "He is my friends."],
    type: "grammar"
  },
  {
    level: 1,
    question: "Choose the correct sentence:",
    answer: "They play soccer.",
    options: ["They plays soccer.", "They play soccer.", "They playing soccer.", "They play soccers."],
    type: "grammar"
  },
  {
    level: 1,
    question: "Read: 'Tom eats an apple every day.' What does Tom eat?",
    answer: "An apple",
    options: ["A banana", "An apple", "A cake", "A sandwich"],
    type: "reading"
  },
  {
    level: 1,
    question: "Read: 'Sara has a red ball.' What color is Sara's ball?",
    answer: "Red",
    options: ["Blue", "Red", "Green", "Yellow"],
    type: "reading"
  },
  {
    level: 1,
    question: "Read: 'Mike rides his bike to school.' How does Mike go to school?",
    answer: "By bike",
    options: ["By car", "By bike", "By bus", "By train"],
    type: "reading"
  },
  {
    level: 1,
    question: "Read: 'The dog sleeps in a small house.' Where does the dog sleep?",
    answer: "In a small house",
    options: ["In a tree", "In a small house", "In a car", "In a park"],
    type: "reading"
  },
  {
    level: 1,
    question: "Read: 'Anna draws a picture of a tree.' What does Anna draw?",
    answer: "A tree",
    options: ["A house", "A tree", "A car", "A cat"],
    type: "reading"
  }
];

const defaultQuestions = [
  // Level 2 dan seterusnya
  {
    level: 2,
    question: "Read: 'Anna likes to draw pictures.' What does Anna like to do?",
    answer: "Draw pictures",
    options: ["Play games", "Draw pictures", "Read books", "Sing songs"],
    type: "reading"
  },
  {
    level: 3,
    question: "What is the opposite of 'hot'?",
    answer: "Cold",
    options: ["Warm", "Cold", "Bright", "Heavy"],
    type: "vocabulary"
  },
  {
    level: 3,
    question: "Which sentence is correct?",
    answer: "They are playing in the park.",
    options: ["They is playing in the park.", "They are playing in the park.", "They plays in the park.", "They playing in the park."],
    type: "grammar"
  },
  {
    level: 4,
    question: "What does the word 'curious' mean?",
    answer: "Eager to learn",
    options: ["Eager to learn", "Very tired", "Extremely loud", "Always late"],
    type: "vocabulary"
  },
  {
    level: 4,
    question: "Which sentence uses the correct present perfect tense?",
    answer: "She has just finished her homework.",
    options: [
      "She has just finished her homework.",
      "She just finish her homework.",
      "She have finished her homework.",
      "She finished her homework just."
    ],
    type: "grammar"
  },
  {
    level: 5,
    question: "Read: 'Mark went hiking with his friends. They climbed a tall mountain.' What did Mark and his friends do?",
    answer: "Climbed a mountain",
    options: ["Swam in a lake", "Climbed a mountain", "Played soccer", "Watched a movie"],
    type: "reading"
  },
  {
    level: 6,
    question: "What is the meaning of 'persistent'?",
    answer: "Continuing despite difficulties",
    options: ["Giving up easily", "Continuing despite difficulties", "Moving quickly", "Feeling scared"],
    type: "vocabulary"
  },
  {
    level: 6,
    question: "Which sentence uses the correct past perfect tense?",
    answer: "They had left before the storm started.",
    options: [
      "They left before the storm started.",
      "They had left before the storm started.",
      "They have left before the storm started.",
      "They leaving before the storm started."
    ],
    type: "grammar"
  },
  {
    level: 7,
    question: "What is the synonym of 'meticulous'?",
    answer: "Careful and precise",
    options: ["Careful and precise", "Careless", "Quick and sloppy", "Bold and risky"],
    type: "vocabulary"
  },
  {
    level: 7,
    question: "Which sentence uses the correct passive voice?",
    answer: "The book was written by a famous author.",
    options: [
      "The book wrote by a famous author.",
      "The book was written by a famous author.",
      "The book is written by a famous author.",
      "The book has written by a famous author."
    ],
    type: "grammar"
  },
  {
    level: 8,
    question: "Read: 'The festival attracted thousands of visitors. It featured music, dance, and local crafts.' What did the festival feature?",
    answer: "Music, dance, and crafts",
    options: [
      "Sports and games",
      "Music, dance, and crafts",
      "Food and drinks only",
      "Movies and lectures"
    ],
    type: "reading"
  },
  {
    level: 9,
    question: "What does the word 'ameliorate' mean?",
    answer: "To improve",
    options: ["To worsen", "To improve", "To ignore", "To destroy"],
    type: "vocabulary"
  },
  {
    level: 10,
    question: "Read: 'Dr. Lee conducted research on climate change. Her study showed that rising temperatures affect marine life.' What did Dr. Lee's study show?",
    answer: "Rising temperatures affect marine life",
    options: [
      "Marine life is unaffected",
      "Rising temperatures affect marine life",
      "Temperatures are decreasing",
      "Marine life is increasing"
    ],
    type: "reading"
  }
];

const characters = [
  { name: 'Wizard', icon: '🧙‍♂️' },
  { name: 'Knight', icon: '⚔️' },
  { name: 'Archer', icon: '🏹' },
  { name: 'Rogue', icon: '🗡️' }
];

const shopItems = [
  { type: 'torch', icon: '🔥', name: 'Obor', price: 8, desc: 'Tingkatkan jarak pandang menjadi 4 kotak selama 10 detik.' },
  { type: 'potion', icon: '🧪', name: 'Ramuan', price: 12, desc: 'Tambah 1 nyawa (maksimal 5 nyawa).', max: 5, check: () => lives < 5 },
  { type: 'gem', icon: '💎', name: 'Permata', price: 5, desc: 'Tambah 50 poin ke skor.' }
];

// Optimasi generateQuestion untuk mengurangi delay
async function generateQuestion() {
  // Prioritaskan cache untuk Level 1
  if (level === 1 && level1QuestionsCache.length > 0) {
    const question = level1QuestionsCache[Math.floor(Math.random() * level1QuestionsCache.length)];
    const shuffledOptions = [...question.options].sort(() => Math.random() - 0.5);
    return {
      question: question.question,
      answer: question.answer,
      options: shuffledOptions,
      type: question.type
    };
  }

  try {
    const response = await fetch(`${API_URL}?level=${level}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      timeout: 5000 // Timeout 5 detik untuk mencegah delay panjang
    });
    if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    if (!data.question || !data.correct_answer || !data.option1 || !data.option2 || !data.option3 || !data.option4 || !data.type) {
      throw new Error('Invalid question data');
    }
    const options = [data.option1, data.option2, data.option3, data.option4];
    const shuffledOptions = [...options].sort(() => Math.random() - 0.5);
    return {
      question: data.question,
      answer: data.correct_answer,
      options: shuffledOptions,
      type: data.type
    };
  } catch (error) {
    console.error('Failed to fetch question:', error.message);
    const levelQuestions = defaultQuestions.filter(q => q.level === level);
    let question;
    if (levelQuestions.length > 0) {
      question = levelQuestions[Math.floor(Math.random() * levelQuestions.length)];
    } else {
      const lowerLevelQuestions = defaultQuestions.filter(q => q.level <= level).sort((a, b) => b.level - a.level);
      question = lowerLevelQuestions[0] || defaultQuestions[0];
    }
    const shuffledOptions = [...question.options].sort(() => Math.random() - 0.5);
    return {
      question: question.question,
      answer: question.answer,
      options: shuffledOptions,
      type: question.type
    };
  }
}

function generateMaze() {
  const newMaze = Array(MAZE_SIZE).fill(null).map(() => Array(MAZE_SIZE).fill(1));

  function carve(x, y) {
    const directions = [[0, -2], [2, 0], [0, 2], [-2, 0]].sort(() => Math.random() - 0.5);
    directions.forEach(([dx, dy]) => {
      const nx = x + dx;
      const ny = y + dy;
      if (nx > 0 && nx < MAZE_SIZE - 1 && ny > 0 && ny < MAZE_SIZE - 1 && newMaze[ny][nx] === 1) {
        newMaze[y + dy / 2][x + dx / 2] = 0;
        newMaze[ny][nx] = 0;
        carve(nx, ny);
      }
    });
  }

  for (let i = 0; i < MAZE_SIZE; i++) {
    newMaze[0][i] = 1;
    newMaze[MAZE_SIZE - 1][i] = 1;
    newMaze[i][0] = 1;
    newMaze[i][MAZE_SIZE - 1] = 1;
  }

  newMaze[1][1] = 0;
  carve(1, 1);
  newMaze[MAZE_SIZE - 2][MAZE_SIZE - 2] = 2;

  return newMaze;
}

function generateItems(mazeData) {
  const newItems = [];
  const itemTypes = [
    { type: 'torch', icon: '🔥', chance: 0.15 },
    { type: 'coin', icon: '💰', chance: 0.25 },
    { type: 'gem', icon: '💎', chance: 0.08 },
    { type: 'potion', icon: '🧪', chance: 0.1 }
  ];

  for (let y = 2; y < MAZE_SIZE - 2; y++) {
    for (let x = 2; x < MAZE_SIZE - 2; x++) {
      if (mazeData[y][x] === 0 && Math.random() < 0.15) {
        const roll = Math.random();
        let cumulative = 0;
        for (let item of itemTypes) {
          cumulative += item.chance;
          if (roll < cumulative) {
            newItems.push({ x, y, ...item });
            break;
          }
        }
      }
    }
  }

  let chestX, chestY;
  do {
    chestX = Math.floor(Math.random() * (MAZE_SIZE - 4)) + 2;
    chestY = Math.floor(Math.random() * (MAZE_SIZE - 4)) + 2;
  } while (mazeData[chestY][chestX] !== 0 || (chestX < 5 && chestY < 5) || newItems.some(item => item.x === chestX && item.y === chestY));

  newItems.push({ x: chestX, y: chestY, type: 'chest', icon: '📦' });
  return newItems;
}

function generateEnemies(mazeData) {
  const newEnemies = [];
  const enemyCount = 3 + level * 2;
  for (let i = 0; i < enemyCount; i++) {
    let x, y;
    do {
      x = Math.floor(Math.random() * (MAZE_SIZE - 4)) + 2;
      y = Math.floor(Math.random() * (MAZE_SIZE - 4)) + 2;
    } while (mazeData[y][x] !== 0 || (x < 5 && y < 5));
    newEnemies.push({
      id: i,
      x,
      y,
      hp: 30 + level * 10,
      currentHp: 30 + level * 10,
      icon: ['👻', '👹', '💀', '🧟'][Math.floor(Math.random() * 4)]
    });
  }
  return newEnemies;
}

function startMenu() {
  gameState = 'menu';
  selectedCharacter = null;
  chestItem = null;
  notification = null;
  showRulesModal = false;
  showExitPrompt = false;
  isRefreshAttempt = false;
  player = { x: 1, y: 1 };
  maze = [];
  revealed = {};
  torches = 3;
  torchActive = false;
  keys = 0;
  coins = 0;
  score = 0;
  level = 1;
  items = [];
  enemies = [];
  lives = 3;
  showQuestion = false;
  currentQuestion = null;
  selectedAnswer = '';
  visitedCells = new Set();
  showLevelUpPrompt = false;
  hasChosenToStay = false;
  showShop = false;
  if (torchTimeout) clearTimeout(torchTimeout);
  if (chestAnimationTimeout) clearTimeout(chestAnimationTimeout);
  if (notificationTimeout) clearTimeout(notificationTimeout);
  if (feedbackTimeout) clearTimeout(feedbackTimeout);
  render();
}

function startGame() {
  gameState = 'characterSelect';
  selectedCharacter = null;
  chestItem = null;
  notification = null;
  showRulesModal = false;
  showExitPrompt = false;
  isRefreshAttempt = false;
  if (chestAnimationTimeout) clearTimeout(chestAnimationTimeout);
  if (notificationTimeout) clearTimeout(notificationTimeout);
  render();
}

function startPlaying() {
  if (!selectedCharacter) {
    notification = { text: 'Pilih karakter terlebih dahulu!', icon: '⚠️', color: '#facc15' };
    setTimeout(() => { notification = null; render(); }, 2000);
    return;
  }
  gameState = 'playing';
  maze = generateMaze();
  player = { x: 1, y: 1 };
  revealed = {};
  torches = 3;
  torchActive = false;
  keys = 0;
  coins = 0;
  score = 0;
  level = 1;
  items = generateItems(maze);
  enemies = generateEnemies(maze);
  lives = 3;
  visitedCells = new Set();
  hasChosenToStay = false;
  chestItem = null;
  showShop = false;
  notification = null;
  showRulesModal = false;
  showExitPrompt = false;
  isRefreshAttempt = false;
  if (torchTimeout) clearTimeout(torchTimeout);
  if (chestAnimationTimeout) clearTimeout(chestAnimationTimeout);
  if (notificationTimeout) clearTimeout(notificationTimeout);
  updateVision(1, 1, BASE_VISION);
  render();
}

function nextLevel() {
  level++;
  maze = generateMaze();
  player = { x: 1, y: 1 };
  revealed = {};
  torchActive = false;
  items = generateItems(maze);
  enemies = generateEnemies(maze);
  visitedCells = new Set();
  hasChosenToStay = false;
  chestItem = null;
  showShop = false;
  notification = null;
  showRulesModal = false;
  showExitPrompt = false;
  isRefreshAttempt = false;
  if (torchTimeout) clearTimeout(torchTimeout);
  if (chestAnimationTimeout) clearTimeout(chestAnimationTimeout);
  if (notificationTimeout) clearTimeout(notificationTimeout);
  updateVision(1, 1, BASE_VISION);
  render();
}

function updateVision(px, py, radius) {
  for (let y = py - radius; y <= py + radius; y++) {
    for (let x = px - radius; x <= px + radius; x++) {
      if (x >= 0 && x < MAZE_SIZE && y >= 0 && y < MAZE_SIZE) {
        const distance = Math.sqrt((x - px) ** 2 + (y - py) ** 2);
        if (distance <= radius) {
          revealed[`${x},${y}`] = true;
        }
      }
    }
  }
}

function isVisible(x, y) {
  const visionRadius = torchActive ? 4 : BASE_VISION;
  const distance = Math.sqrt((x - player.x) ** 2 + (y - player.y) ** 2);
  return distance <= visionRadius;
}

function collectItem(item) {
  if (notificationTimeout) clearTimeout(notificationTimeout);
  switch (item.type) {
    case 'torch':
      torches++;
      score += 20;
      notification = { text: 'Kamu mendapatkan obor!', icon: '🔥', color: '#fb923c' };
      break;
    case 'chest':
      notification = { text: 'Kamu menemukan peti!', icon: '📦', color: '#eab308' };
      gameState = 'chestOpening';
      chestItem = item;
      if (chestAnimationTimeout) clearTimeout(chestAnimationTimeout);
      chestAnimationTimeout = setTimeout(() => {
        completeChestOpening();
      }, 5000);
      break;
    case 'coin':
      coins++;
      score += 10;
      notification = { text: 'Kamu mendapatkan koin!', icon: '💰', color: '#facc15' };
      break;
    case 'gem':
      score += 50;
      notification = { text: 'Kamu mendapatkan permata!', icon: '💎', color: '#3b82f6' };
      break;
    case 'potion':
      lives = Math.min(lives + 1, 5);
      score += 40;
      notification = { text: 'Kamu mendapatkan ramuan!', icon: '🧪', color: '#a855f7' };
      break;
  }
  if (notification && item.type !== 'chest') {
    notificationTimeout = setTimeout(() => {
      notification = null;
      render();
    }, 2000);
  }
  if (item.type !== 'chest') {
    items = items.filter(i => i !== item);
  }
  render();
}

function completeChestOpening() {
  if (gameState !== 'chestOpening' || !chestItem) {
    return;
  }
  keys = Math.min(keys + 1, 1);
  score += 100;
  items = items.filter(i => i !== chestItem);
  chestItem = null;
  gameState = 'playing';
  notification = null;
  if (chestAnimationTimeout) clearTimeout(chestAnimationTimeout);
  if (notificationTimeout) clearTimeout(notificationTimeout);
  render();
}

function buyItem(item) {
  if (coins < item.price) return;
  if (item.check && !item.check()) return;
  coins -= item.price;
  switch (item.type) {
    case 'gem':
      score += 50;
      notification = { text: 'Kamu membeli permata!', icon: '💎', color: '#3b82f6' };
      break;
    case 'torch':
      torches++;
      score += 20;
      notification = { text: 'Kamu membeli obor!', icon: '🔥', color: '#fb923c' };
      break;
    case 'potion':
      lives = Math.min(lives + 1, 5);
      score += 40;
      notification = { text: 'Kamu membeli ramuan!', icon: '🧪', color: '#a855f7' };
      break;
  }
  notificationTimeout = setTimeout(() => {
    notification = null;
    render();
  }, 1000);
  render();
}

function toggleShop() {
  if (gameState === 'playing' && !showQuestion && !showLevelUpPrompt) {
    showShop = !showShop;
    showExitPrompt = false;
    isRefreshAttempt = false;
    render();
  }
}

function toggleRulesModal() {
  if (gameState === 'menu') {
    showRulesModal = !showRulesModal;
    showExitPrompt = false;
    isRefreshAttempt = false;
    render();
  }
}

function toggleExitPrompt(isRefresh = false) {
  if (gameState === 'playing' && !showQuestion && !showLevelUpPrompt && !showShop) {
    showExitPrompt = !showExitPrompt;
    isRefreshAttempt = isRefresh;
    render();
  }
}

function movePlayer(dx, dy) {
  if (gameState === 'chestOpening') {
    return;
  }
  if (gameState !== 'playing' || showQuestion || showLevelUpPrompt || showShop || showExitPrompt) return;

  const newX = player.x + dx;
  const newY = player.y + dy;

  if (newX < 0 || newX >= MAZE_SIZE || newY < 0 || newY >= MAZE_SIZE) return;
  if (maze[newY][newX] === 1) return;

  if (maze[newY][newX] === 2) {
    if (keys >= 1 && !hasChosenToStay) {
      showLevelUpPrompt = true;
      render();
      return;
    }
  }

  const enemy = enemies.find(e => e.x === newX && e.y === newY);
  if (enemy) {
    // Set showQuestion ke true segera untuk rendering cepat
    showQuestion = true;
    currentQuestion = { enemy }; // Placeholder sementara
    render(); // Render modal kosong untuk respons cepat
    generateQuestion().then(question => {
      currentQuestion = { ...question, enemy };
      selectedAnswer = '';
      feedbackMessage = null;
      if (feedbackTimeout) clearTimeout(feedbackTimeout);
      render();
    }).catch(error => {
      console.error('Error loading question:', error);
      const question = level1QuestionsCache[0] || defaultQuestions[0];
      const shuffledOptions = [...question.options].sort(() => Math.random() - 0.5);
      currentQuestion = { ...question, options: shuffledOptions, enemy };
      selectedAnswer = '';
      feedbackMessage = null;
      if (feedbackTimeout) clearTimeout(feedbackTimeout);
      render();
    });
    return;
  }

  const item = items.find(i => i.x === newX && i.y === newY);
  if (item) {
    collectItem(item);
  }

  player = { x: newX, y: newY };

  const cellKey = `${newX},${newY}`;
  if (!visitedCells.has(cellKey)) {
    visitedCells.add(cellKey);
    score += 5;
  }

  if (maze[newY][newX] === 2) {
    hasChosenToStay = false;
  }

  const visionRadius = torchActive ? 4 : BASE_VISION;
  updateVision(newX, newY, visionRadius);
  render();
}

function toggleTorch() {
  if (torches > 0 && !torchActive) {
    torchActive = true;
    torches--;
    updateVision(player.x, player.y, 4);
    render();
    if (torchTimeout) clearTimeout(torchTimeout);
    torchTimeout = setTimeout(() => {
      torchActive = false;
      updateVision(player.x, player.y, BASE_VISION);
      render();
    }, 10000);
  }
}

function handleAnswer() {
  if (!currentQuestion || selectedAnswer === '') return;
  if (selectedAnswer === currentQuestion.answer) {
    enemies = enemies.filter(e => e.id !== currentQuestion.enemy.id);
    score += 100;
    feedbackMessage = { text: '✅ Benar! Musuh dikalahkan!', color: '#22c55e' };
    const roll = Math.random();
    if (roll < 0.5) {
      const coinAmount = Math.floor(Math.random() * 3) + 2;
      coins += coinAmount;
      notification = { text: `Kamu mendapatkan ${coinAmount} koin!`, icon: '💰', color: '#facc15' };
    } else if (roll < 0.8) {
      torches++;
      notification = { text: 'Kamu mendapatkan obor!', icon: '🔥', color: '#fb923c' };
    } else {
      lives = Math.min(lives + 1, 5);
      notification = { text: 'Kamu mendapatkan nyawa!', icon: '❤️', color: '#ef4444' };
    }
  } else {
    lives--;
    feedbackMessage = { text: '❌ Salah! Kehilangan 1 nyawa!', color: '#ef4444' };
    if (lives <= 0) {
      gameState = 'gameover';
      torches = 0;
      keys = 0;
      coins = 0;
      notification = null;
    }
  }
  render();
  if (gameState !== 'gameover') {
    feedbackTimeout = setTimeout(() => {
      feedbackMessage = null;
      showQuestion = false;
      currentQuestion = null;
      selectedAnswer = '';
      if (notification) {
        notificationTimeout = setTimeout(() => {
          notification = null;
          render();
        }, 1000);
      }
      render();
    }, 1000);
  }
}

function handleLevelUp() {
  score += 500 * level;
  keys = 0;
  showLevelUpPrompt = false;
  showExitPrompt = false;
  isRefreshAttempt = false;
  nextLevel();
}

function handleStayInLevel() {
  showLevelUpPrompt = false;
  hasChosenToStay = true;
  showExitPrompt = false;
  isRefreshAttempt = false;
  render();
}

function selectCharacter(character) {
  selectedCharacter = character;
  showExitPrompt = false;
  isRefreshAttempt = false;
  render();
}

function handleKeyPress(e) {
  if (gameState === 'chestOpening') {
    return;
  }
  if (showExitPrompt) {
    if (e.key === 'Enter') {
      startMenu();
    } else if (e.key === 'Escape') {
      showExitPrompt = false;
      isRefreshAttempt = false;
      render();
    }
    return;
  }
  if (gameState !== 'playing' || showLevelUpPrompt || showShop) return;
  if (showQuestion && currentQuestion) {
    const key = e.key.toLowerCase();
    if (key >= '1' && key <= '4') {
      const index = parseInt(key) - 1;
      if (index < currentQuestion.options.length) {
        selectedAnswer = currentQuestion.options[index];
        render();
      }
    } else if (key === 'enter' && selectedAnswer !== '') {
      handleAnswer();
    }
    return;
  }
  switch (e.key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      e.preventDefault();
      movePlayer(0, -1);
      break;
    case 'ArrowDown':
    case 's':
    case 'S':
      e.preventDefault();
      movePlayer(0, 1);
      break;
    case 'ArrowLeft':
    case 'a':
    case 'A':
      e.preventDefault();
      movePlayer(-1, 0);
      break;
    case 'ArrowRight':
    case 'd':
    case 'D':
      e.preventDefault();
      movePlayer(1, 0);
      break;
    case 't':
    case 'T':
      toggleTorch();
      break;
    case 'p':
    case 'P':
      toggleShop();
      break;
    case 'Escape':
      toggleExitPrompt();
      break;
    case 'F5':
    case 'r':
    case 'R':
      if (e.ctrlKey || e.key === 'F5') {
        e.preventDefault();
        toggleExitPrompt(true);
      }
      break;
  }
}

window.addEventListener('beforeunload', (e) => {
  if (gameState === 'playing' && !showExitPrompt) {
    e.preventDefault();
    e.returnValue = 'Kamu yakin ingin refresh? Semua progres akan hilang!';
    toggleExitPrompt(true);
  }
});

function render() {
  const app = document.getElementById('app');
  if (!app) {
    console.error('Element #app not found');
    return;
  }
  if (gameState === 'chestOpening' && chestItem) {
    app.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-content modal-chest">
          <div class="modal-icon">
            <div class="chest-animation">
              <div class="chest-part">📦</div>
              <div class="key-part">🔑</div>
              <div class="confetti-particle"></div>
              <div class="confetti-particle"></div>
              <div class="confetti-particle"></div>
              <div class="confetti-particle"></div>
              <div class="confetti-particle"></div>
              <div class="confetti-particle"></div>
              <div class="confetti-particle"></div>
              <div class="confetti-particle"></div>
            </div>
          </div>
          <h2 class="modal-title modal-title-anim">Peti Terbuka!</h2>
          <p class="modal-text modal-text-anim">Kamu mendapatkan kunci!</p>
        </div>
      </div>
    `;
    return;
  }
  if (gameState === 'menu') {
    app.innerHTML = `
      <div class="menu-screen text-center">
        <div class="menu-icon">🔦</div>
        <h1 class="title">DARK MAZE EXPLORER</h1>
        <p class="subtitle">Jelajahi labirin gelap dengan vision terbatas!</p>
        <div class="instructions">
          <h2>🎮 Cara Main:</h2>
          <p>🧙‍♂️ Pilih karakter untuk memulai.</p>
          <p>🕹️ Gunakan WASD/Arrow Keys untuk bergerak.</p>
          <p>👁️ Lihat radius 2 kotak, kotak terlihat tetap terbuka.</p>
          <p>🔥 Tekan T untuk obor (4 kotak, 10 detik).</p>
          <p>🏪 Tekan P untuk toko, beli item dengan koin.</p>
          <p>💰 Kumpulkan koin, permata, obor, ramuan, peti (kunci).</p>
          <p>📦 Cari kunci untuk membuka pintu keluar (🏁).</p>
          <p>👻 Lawan monster dengan kuis Bahasa Inggris.</p>
          <p>📊 Skor: +5/kotak, +10/koin, +50/permata, +100/peti.</p>
          <p>🏁 Capai pintu untuk naik level (+500 × level).</p>
          <p>💀 Nyawa habis = game over.</p>
          <button class="btn-rules" onclick="toggleRulesModal()">📜 Peraturan Lengkap</button>
        </div>
        <button class="btn-start" onclick="startGame()">🚀 MULAI PETUALANGAN</button>
        <p><a href="${ADMIN_URL}" style="color: #4CAF50;"></a></p>
      </div>
    `;
    if (showRulesModal) {
      app.innerHTML += `
        <div class="modal-overlay">
          <div class="modal-content modal-rules">
            <div class="modal-icon pulse">📜</div>
            <h2 class="modal-title modal-title-anim">Peraturan Lengkap</h2>
            <div class="modal-info-box">
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;">🧙‍♂️ <strong>Pilih karakter</strong> - Pilih pahlawanmu (Wizard, Knight, Archer, atau Rogue) untuk memulai petualangan di labirin gelap!</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;">🕹️ <strong>WASD / Arrow Keys</strong> - Gunakan tombol WASD atau panah untuk bergerak ke atas, bawah, kiri, atau kanan satu kotak per langkah.</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;">👁️ <strong>Penglihatan terbatas</strong> - Kamu hanya bisa melihat radius 2 kotak di sekitarmu (bentuk lingkaran). Kotak yang sudah dilihat tetap terbuka.</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;">🔥 <strong>Obor (T)</strong> - Tekan T untuk menyalakan obor (4 kotak penglihatan, 10 detik). Membutuhkan 1 obor per penggunaan, awal mula 3 obor.</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;">🏪 <strong>Toko (P)</strong> - Tekan P untuk membuka toko. Beli obor (10 koin), ramuan (+1 nyawa, 20 koin), atau permata (+50 poin, 5 koin). Item hanya bisa dibeli jika koin cukup dan syarat terpenuhi (misal: nyawa < 5 untuk ramuan).</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;">💰 <strong>Kumpulkan item</strong> - Temukan item di labirin:</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;margin-left:1.5rem;">- 💰 <strong>Koin</strong>: +10 poin, digunakan di toko.</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;margin-left:1.5rem;">- 💎 <strong>Permata</strong>: +50 poin.</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;margin-left:1.5rem;">- 🔥 <strong>Obor</strong>: Tambah 1 obor untuk penglihatan lebih jauh.</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;margin-left:1.5rem;">- 🧪 <strong>Ramuan</strong>: Tambah 1 nyawa (maksimal 5 nyawa).</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;margin-left:1.5rem;">- 📦 <strong>Peti</strong>: Berisi kunci, dibuka dengan animasi (4 detik), +100 poin.</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;">📦 <strong>Peti dan kunci</strong> - Cari peti untuk mendapatkan 1 kunci (maksimal 1 kunci). Kunci diperlukan untuk membuka pintu keluar (🏁). Setelah membuka pintu, pilih lanjut ke level berikutnya (+500 poin × level) atau tetap eksplorasi (kunci hilang saat pindah level).</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;">👻 <strong>Lawan monster</strong> - Hadapi monster dengan menjawab kuis Bahasa Inggris (kosa kata, tata bahasa, atau bacaan). Tekan 1-4 untuk pilih jawaban, Enter untuk serang:</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;margin-left:1.5rem;">- ✅ <strong>Benar</strong>: +100 poin, monster hilang, dapat hadiah (50% koin 2-4, 30% obor, 20% nyawa).</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;margin-left:1.5rem;">- ❌ <strong>Salah</strong>: -1 nyawa. Jika nyawa habis (0), permainan berakhir.</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;">📊 <strong>Skor dan eksplorasi</strong> - Dapatkan poin: +5 per kotak baru, +10 koin, +50 permata, +20 obor, +40 ramuan, +100 peti, +100 kalahkan monster, +500 × level saat naik level.</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;">🏁 <strong>Level dan progres</strong> - Capai pintu keluar (🏁) dengan kunci untuk naik level. Level baru: labirin baru, musuh lebih banyak (3 + 2 × level), nyawa dan item tetap, kunci direset ke 0.</p>
              <p class="modal-text-anim" style="font-size:1.125rem;margin-bottom:0.75rem;">💀 <strong>Game over</strong> - Jika nyawa habis, permainan berakhir. Lihat skor akhir, level tercapai, koin terkumpul, dan kotak yang dieksplorasi. Tekan "Main Lagi" untuk ulang dari karakter.</p>
            </div>
            <button class="btn-close-rules" onclick="toggleRulesModal()">Tutup</button>
          </div>
        </div>
      `;
    }
  } else if (gameState === 'characterSelect') {
    const characterHTML = characters.map((character, index) => `
      <div class="character-option ${selectedCharacter && selectedCharacter.name === character.name ? 'selected' : ''}" data-character-index="${index}">
        <div class="character-icon">${character.icon}</div>
        <div class="character-name">${character.name}</div>
      </div>
    `).join('');
    app.innerHTML = `
      <div class="character-select-screen text-center">
        <h1 class="title">Pilih Karakter</h1>
        <p class="subtitle">Pilih pahlawanmu untuk menjelajahi labirin!</p>
        <div class="character-grid">
          ${characterHTML}
        </div>
        <button class="btn-character" ${selectedCharacter ? '' : 'disabled'} onclick="startPlaying()">🚀 MULAI BERMAIN</button>
      </div>
    `;
    document.querySelectorAll('.character-option').forEach((element, index) => {
      element.addEventListener('click', () => {
        selectCharacter(characters[index]);
      });
    });
  } else if (gameState === 'playing') {
    const mazeHTML = maze.map((row, y) =>
      row.map((cell, x) => {
        const visible = isVisible(x, y);
        const isPlayerPos = player.x === x && player.y === y;
        const item = items.find(i => i.x === x && i.y === y);
        const enemy = enemies.find(e => e.x === x && e.y === y);
        let bgColor = '#000';
        if (visible) {
          if (cell === 1) bgColor = '#1f2937';
          else if (cell === 2) bgColor = '#16a34a';
          else bgColor = '#374151';
        }
        let shadow = 'none';
        if (isPlayerPos && visible) {
          shadow = torchActive ? '0 0 60px #ff6600' : '0 0 30px #ffff00';
        }
        let content = '';
        if (visible && isPlayerPos) {
          content = `<div class="pulse" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:24px;">${selectedCharacter.icon}</div>`;
        } else if (visible && item && !isPlayerPos) {
          content = `<div class="bounce" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:20px;">${item.icon}</div>`;
        } else if (visible && enemy && !isPlayerPos) {
          content = `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:24px;">${enemy.icon}</div>`;
        } else if (visible && cell === 2 && !isPlayerPos) {
          content = '<div class="pulse" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:24px;">🏁</div>';
        }
        return `<div class="maze-cell" style="left:${x * CELL_SIZE}px;top:${y * CELL_SIZE}px;width:${CELL_SIZE}px;height:${CELL_SIZE}px;background:${bgColor};border:${visible ? '1px solid #374151' : 'none'};box-shadow:${shadow};">${content}</div>`;
      }).join('')
    ).join('');
    app.innerHTML = `
      ${notification && !showQuestion && !showShop && !showLevelUpPrompt && !showExitPrompt ? `
        <div class="notification">
          <span>${notification.icon}</span>
          <span>${notification.text}</span>
        </div>
      ` : ''}
      <div class="stats-panel">
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-value" style="color:#ef4444;">${'❤️'.repeat(lives)}</div>
            <div class="stat-label">Lives</div>
          </div>
          <div class="stat-item">
            <div class="stat-value" style="color:#eab308;">⭐ ${score}</div>
            <div class="stat-label">Score</div>
          </div>
          <div class="stat-item">
            <div class="stat-value" style="color:#3b82f6;">🗺️ ${level}</div>
            <div class="stat-label">Level</div>
          </div>
          <div class="stat-item">
            <div class="stat-value" style="color:#22c55e;">🔑 ${keys}</div>
            <div class="stat-label">Keys</div>
          </div>
          <div>
            <div class="stat-value" style="color:#f97316;">💰 ${coins}</div>
            <div class="stat-label">Coins</div>
          </div>
          <div class="stat-item">
            <div class="stat-value ${torchActive ? 'pulse' : ''}" style="color:${torchActive ? '#fb923c' : '#9ca3af'};">🔥 ${torches}</div>
            <div class="stat-label">Torch (T)</div>
          </div>
        </div>
        <button class="btn-shop" style="font-size:1rem;padding:0.5rem 1rem;margin-top:0.5rem;" onclick="toggleShop()">🏪 Buka Toko (P)</button>
        <button class="btn-exit" style="font-size:1rem;padding:0.5rem 1rem;margin-top:0.5rem;margin-left:0.5rem;" onclick="toggleExitPrompt()">🚪 Keluar</button>
      </div>
      <div class="maze-container">
        <div class="maze" style="width:${MAZE_SIZE * CELL_SIZE}px;height:${MAZE_SIZE * CELL_SIZE}px;">
          ${mazeHTML}
        </div>
      </div>
      <div class="info-text">
        <p>Explored: ${visitedCells.size} Block | Items: ${items.length} | Enemies: ${enemies.length}</p>
        ${keys === 0 ? '<p style="color:#facc15;" class="pulse">📦 Cari peti untuk dapat kunci!</p>' : ''}
        ${keys === 1 ? '<p style="color:#22c55e;" class="pulse">✅ Kunci sudah didapat! Menuju exit 🏁</p>' : ''}
      </div>
    `;
    if (showLevelUpPrompt) {
      app.innerHTML += `
        <div class="modal-overlay">
          <div class="modal-content modal-levelup">
            <div class="modal-icon">🏁</div>
            <h2 class="modal-title modal-title-anim">Level Complete!</h2>
            <p class="modal-text modal-text-anim">Kamu sudah punya kunci! Mau lanjut ke level berikutnya?</p>
            <div class="modal-info-box">
              <p style="font-size:1.125rem;text-align:center;margin-bottom:0.5rem;">
                <strong>Bonus Level:</strong> +${500 * level} points
              </p>
              <p style="font-size:1.125rem;text-align:center;">
                <strong>Next Level:</strong> ${level + 1}
              </p>
            </div>
            <div class="btn-grid">
              <button class="btn btn-yellow" onclick="handleStayInLevel()">🔍 Eksplorasi Lagi</button>
              <button class="btn btn-green" onclick="handleLevelUp()">➡️ Next Level</button>
            </div>
            <p class="warning-text" style="color:#e5e7eb;">
              Kunci akan hilang jika pindah level!
            </p>
          </div>
        </div>
      `;
    }
    if (showQuestion && currentQuestion) {
      const optionsHTML = currentQuestion.options ? currentQuestion.options.map((option, index) => `
        <button 
          class="btn btn-option ${selectedAnswer === option ? 'selected' : ''}" 
          onclick="selectedAnswer='${option}';render();">
          ${String.fromCharCode(65 + index)}. ${option}
        </button>
      `).join('') : '<p>Loading question...</p>';
      app.innerHTML += `
        <div class="modal-overlay">
          <div class="modal-content modal-question">
            <div class="modal-icon">${currentQuestion.enemy.icon}</div>
            <h2 class="modal-title">Hadapi Monster!</h2>
            <p class="modal-text">Jawab pertanyaan untuk mengalahkan monster! (Gunakan 1-4 untuk memilih)</p>
            ${feedbackMessage ? `<p class="feedback-message" style="color:${feedbackMessage.color};">${feedbackMessage.text}</p>` : ''}
            <div class="modal-info-box">
              <p class="question-text">${currentQuestion.question || 'Loading...'}</p>
            </div>
            <div class="option-grid">
              ${optionsHTML}
            </div>
            <button 
              class="btn-attack" 
              ${selectedAnswer === '' || !currentQuestion.options ? 'disabled' : ''} 
              onclick="handleAnswer()">
              ⚔️ SERANG!
            </button>
            <p class="warning-text">Jawaban salah = -1 nyawa!</p>
          </div>
        </div>
      `;
    }
    if (showShop) {
      const shopItemsHTML = shopItems.map(item => `
        <div class="shop-item">
          <div class="shop-item-icon">${item.icon}</div>
          <div class="shop-item-name">${item.name}</div>
          <div class="shop-item-price">${item.price} Koin</div>
          <div class="shop-item-desc">${item.desc}</div>
          <button 
            class="btn-buy" 
            ${coins < item.price || (item.check && !item.check()) ? 'disabled' : ''} 
            onclick="buyItem(shopItems[${shopItems.indexOf(item)}])">
            Beli
          </button>
        </div>
      `).join('');
      app.innerHTML += `
        <div class="modal-overlay">
          <div class="modal-content modal-shop">
            <div class="modal-icon">🏪</div>
            <h2 class="modal-title modal-title-anim">Toko</h2>
            <p class="modal-text modal-text-anim">Gunakan koin untuk membeli item!</p>
            <div class="coin-counter">Koin: 💰 ${coins}</div>
            <div class="shop-grid">
              ${shopItemsHTML}
            </div>
            <button class="btn-close-shop" onclick="toggleShop()">Tutup</button>
          </div>
        </div>
      `;
    }
    if (showExitPrompt) {
      app.innerHTML += `
        <div class="modal-overlay">
          <div class="modal-content modal-exit">
            <div class="modal-icon">🚪</div>
            <h2 class="modal-title modal-title-anim">${isRefreshAttempt ? 'Ingin Refresh Permainan?' : 'Keluar dari Permainan?'}</h2>
            <p class="modal-text modal-text-anim">${isRefreshAttempt ? 'Kamu yakin ingin refresh? Semua progres akan hilang dan kembali ke menu utama!' : 'Kamu yakin ingin keluar? Semua progres akan hilang!'}</p>
            <div class="btn-grid">
              <button class="btn btn-green" onclick="startMenu()">✅ ${isRefreshAttempt ? 'Refresh' : 'Keluar'}</button>
              <button class="btn btn-yellow" onclick="toggleExitPrompt()">❌ Tetap Bermain</button>
            </div>
            <p class="warning-text">Tekan Enter untuk ${isRefreshAttempt ? 'refresh' : 'keluar'} atau Escape untuk tetap bermain.</p>
          </div>
        </div>
      `;
    }
  } else if (gameState === 'gameover') {
    app.innerHTML = `
      <div class="gameover-screen text-center">
        <div class="gameover-icon">💀</div>
        <h1 class="gameover-title">Game Over!</h1>
        <div class="gameover-stats">
          <p>Skor Akhir: ⭐ ${score}</p>
          <p>Level Tercapai: 🗺️ ${level}</p>
          <p>Koin Terkumpul: 💰 ${coins}</p>
          <p>Block Dieksplorasi: 🔲 ${visitedCells.size}</p>
        </div>
        <button class="btn-retry" onclick="startGame()">🔄 Main Lagi</button>
      </div>
    `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  if (!app) {
    console.error('Element #app not found');
    document.body.innerHTML = '<p>Error: Game container not found. Please check index.html.</p>';
    return;
  }
  document.addEventListener('keydown', handleKeyPress);
  startMenu();
});