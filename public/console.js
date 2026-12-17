console.log(`// Between us, I still don’t get why people pick Claude over Codex.
// I asked Claude to explain. I’ll find out in 5 hours.

// Try clicking the # next to my name.`);

const trigger = document.querySelector('header a');
const player = document.querySelector('dialog');
const video = player.querySelector('video');
const screen = player.querySelector('.screen');
const offline = player.querySelector('.offline');
const output = player.querySelector('output');
const shortcuts = player.querySelector('.commands');
const input = player.querySelector('input');
const ascii = player.querySelector('pre');
let timer;
let clue = 'git log';

// Downsample only while the terminal renderer is visible.
const canvas = document.createElement('canvas');
canvas.width = 108;
canvas.height = 32;
const ctx = canvas.getContext('2d', { willReadFrequently: true });
function drawFrame() {
  if (video.readyState < 2) return;
  const { width, height } = canvas;
  ctx.drawImage(video, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const ramp = ' .:-=+*#%@';
  let frame = '';
  for (let i = 0; i < pixels.length; i += 4) {
    const light = (pixels[i] + 2 * pixels[i + 1] + pixels[i + 2]) / 4;
    frame += ramp[Math.floor(light * ramp.length / 256)];
    if ((i / 4 + 1) % width === 0) frame += '\n';
  }
  ascii.textContent = frame;
}

function renderMode(enabled) {
  clearInterval(timer);
  ascii.hidden = !enabled;
  video.controls = !enabled;
  if (enabled) {
    drawFrame();
    timer = setInterval(() => {
      if (!video.paused) drawFrame();
    }, 80);
  }
}

function suggest() {
  const commands = screen.hidden ? [] : [ascii.hidden ? 'ascii' : 'video', video.paused ? 'play' : 'pause'];
  commands.push(clue, 'help');
  // Keep the focused button in place when a shortcut changes its label.
  commands.forEach((command, index) => {
    const button = shortcuts.children[index] ?? document.createElement('button');
    button.textContent = command;
    button.onclick = () => run(command);
    if (!button.parentNode) shortcuts.append(button);
  });
  while (shortcuts.childElementCount > commands.length) shortcuts.lastChild.remove();
}

function play() {
  video.play().catch(error => {
    if (error.name === 'NotAllowedError') output.textContent = 'Press play to start.';
  });
}

// A fictional repository. Only these local commands are understood.
function run(command) {
  const cmd = command.trim().toLowerCase();
  switch (cmd) {
    case 'ascii':
    case 'video':
      if (!screen.hidden) renderMode(cmd === 'ascii');
      break;
    case 'pause': video.pause(); break;
    case 'play': if (!screen.hidden) play(); break;
    case 'git roll':
      video.currentTime = 0;
      if (!screen.hidden) play();
      output.textContent = '$ git roll';
      break;
    case 'git log':
      output.textContent = 'fa81e00  fabien  Remove the ads\n1987abc  rick    Initial commitment\n\n1 hidden change. Try git stash pop.';
      clue = 'git stash pop';
      break;
    case 'git stash pop':
      output.textContent = 'Restored .why.txt\nLast edited by a human.';
      clue = 'cat .why.txt';
      break;
    case 'cat .why.txt':
      output.textContent = 'If AI saves me an hour, I want to spend it having coffee with a friend.\n\nWho would you call?';
      clue = 'git log';
      break;
    case 'git blame':
      output.textContent = 'Rick, since 1987. I just fixed the ads.';
      break;
    case 'sudo':
    case 'sudo rm -rf /':
      output.textContent = 'Nice try. The wizard has revoked your privileges.';
      break;
    case 'exit': player.close(); return;
    case 'clear': output.textContent = ''; break;
    case 'help':
      output.textContent = 'ascii · video · play · pause\ngit roll · git log · git blame · clear · exit';
      break;
    default:
      output.textContent = 'Unknown command. Try help.';
  }
  suggest();
}

if (player.showModal) {
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    player.showModal();
    output.textContent = '$ git roll';
    video.src = trigger.href;
    play();
    suggest();
  });
  player.querySelector('.prompt').addEventListener('submit', event => {
    event.preventDefault();
    run(input.value);
    input.value = '';
  });
  video.addEventListener('play', suggest);
  video.addEventListener('pause', suggest);
  video.addEventListener('error', () => {
    renderMode(false);
    screen.hidden = true;
    offline.querySelector('a').href = trigger.href;
    offline.hidden = false;
    suggest();
  });
  player.addEventListener('close', () => {
    renderMode(false);
    video.pause();
    video.removeAttribute('src');
    video.load();
    screen.hidden = false;
    offline.hidden = true;
    clue = 'git log';
    input.value = '';
  });
}
