/* Turkey Run — keyboard + mouse input. Lane changes queue up so a fast
   double-tap crosses two lanes; jump, pause and restart are edge events. */
var TurkeyInput = (function () {
  function Input(onAction) {
    this.onAction = onAction; // fn(action) where action is start|jump|left|right|pause|restart|resume
    this.keys = {};
    var self = this;

    window.addEventListener('keydown', function (e) {
      if (e.repeat) return;
      var k = e.key;
      if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') {
        e.preventDefault();
        self.onAction('jump');
      } else if (k === 'ArrowLeft' || k === 'a' || k === 'A') {
        self.onAction('left');
      } else if (k === 'ArrowRight' || k === 'd' || k === 'D') {
        self.onAction('right');
      } else if (k === 'Enter') {
        self.onAction('start');
      } else if (k === 'p' || k === 'P' || k === 'Escape') {
        self.onAction('pause');
      } else if (k === 'r' || k === 'R') {
        self.onAction('restart');
      }
      self.keys[k] = true;
    });
    window.addEventListener('keyup', function (e) { self.keys[e.key] = false; });

    // mouse: click the left or right half of the play field to steer.
    // Buttons stop the event, so menu clicks never steer.
    window.addEventListener('mousedown', function (e) {
      if (e.target.closest('button')) return;
      if (e.target.closest('.overlay')) return;
      if (e.clientX < window.innerWidth / 2) self.onAction('left');
      else self.onAction('right');
    });
  }

  return { Input: Input };
})();
