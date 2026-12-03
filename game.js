// 1. Game settings and flower images
const names = ['Dahlia', 'Gerbera', 'Rose', 'Camellia'];
const art = ['images/dahlia.png', 'images/gerbera.png',
             'images/rose.png', 'images/camellia.png'];
const R = 6, C = 7;
let board, turn, chosen, over;
const grid = document.getElementById('board');
const message = document.getElementById('status');

// 2. Start or restart the game
function start() {
  board = Array.from({length: R}, () => Array(C).fill(null));
  turn = 0;
  chosen = [0, 0];
  over = false;
  render();
  update();
}

// 3. Update the player turn and flower selection
function update() {
  if (!over) message.textContent = `Player ${turn + 1}’s turn — ${names[chosen[turn]]}`;
  for (let p = 0; p < 2; p++) {
    let side = document.getElementById('p' + (p + 1));
    side.classList.toggle('active', p === turn && !over);
    side.querySelectorAll('button').forEach((b, i) => {
      b.classList.toggle('selected', chosen[p] === i);
      b.disabled = over || p !== turn;
      b.setAttribute('aria-pressed', chosen[p] === i);
    });
  }
}

// 4. Create four flower buttons for each player
for (let p = 0; p < 2; p++) {
  for (let i = 0; i < 4; i++) {
    let b = document.createElement('button');
    b.className = 'flower';
    b.innerHTML = `<img src="${art[i]}" alt=""><small>${names[i]}</small>`;
    b.onclick = () => { chosen[p] = i; update(); };
    document.getElementById('p' + (p + 1)).append(b);
  }
}

// 5. Create the 42 empty cells
function render() {
  grid.innerHTML = '';
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      let b = document.createElement('button');
      b.className = 'cell';
      b.dataset.r = r;
      b.dataset.c = c;
      b.setAttribute('aria-label', `Row ${r+1}, column ${c+1}`);
      b.onclick = () => play(c);
      b.onmouseenter = () => hover(c);
      b.onmouseleave = () => hover(-1);
      grid.append(b);
    }
  }
}
function hover(c) {
  grid.querySelectorAll('.cell').forEach(b => {
    b.classList.toggle('hover', !over && +b.dataset.c === c);
  });
}

// 6. Drop a flower into the lowest empty cell
function play(c) {
  if (over) return;
  let r = R - 1;
  while (r >= 0 && board[r][c] !== null) r--;
  if (r < 0) return;
  board[r][c] = {p: turn, f: chosen[turn]};
  let b = grid.children[r * C + c];
  b.innerHTML = `<img class="drop" src="${art[chosen[turn]]}" alt="${names[chosen[turn]]}, player ${turn+1}">`;
  let line = win(r, c);
  if (line) {
    over = true;
    message.textContent = `Player ${turn+1} wins! Four different flowers in bloom!`;
    line.forEach(([y,x]) => grid.children[y*C+x].classList.add('win'));
  } else if (board[0].every(Boolean)) {
    over = true;
    message.textContent = 'A full garden — it’s a draw!';
  } else {
    turn = 1 - turn;
  }
  update();
  hover(-1);
}

// 7. Check four directions for four DIFFERENT flowers
function win(r, c) {
  for (const [dy, dx] of [[0,1], [1,0], [1,1], [1,-1]]) {
    for (let offset = 0; offset < 4; offset++) {
      const line = Array.from({length:4}, (_,i) => [r+(i-offset)*dy, c+(i-offset)*dx]);
      if (!line.every(([y,x]) => y>=0 && y<R && x>=0 && x<C && board[y][x]!==null)) continue;
      if (new Set(line.map(([y,x]) => board[y][x].f)).size === 4) return line;
    }
  }
  return null;
}

// 8. Connect restart button and begin
document.getElementById('reset').onclick = start;
start();
