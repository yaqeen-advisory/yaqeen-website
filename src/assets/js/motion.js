/* Yaqeen motion engine. A tiny spring toolkit (no libraries).
   Follows the Apple model: a spring is described by "response" (seconds to reach the target,
   not a duration) and "damping" (1 = no overshoot, below 1 = bounce).
   - Springs animate from the value on screen, so they can be interrupted at any moment.
   - They inherit velocity, so a flick continues at the speed of the finger.
   Exposes: window.YQ = { reduce, spring, project, rubber, tracker } */
(function () {
  'use strict';
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');

  function Spring(o) {
    this.value = o.value || 0;
    this.target = this.value;
    this.velocity = 0;
    this.response = o.response || 0.4;
    this.damping = o.damping == null ? 1 : o.damping;
    this.precision = o.precision || 0.01;
    this.onUpdate = o.onUpdate || function () {};
    this.onRest = o.onRest || null;
    this.raf = 0;
    this.last = 0;
    var self = this;
    this._tick = function (now) {
      var dt = Math.min((now - self.last) / 1000, 1 / 20);
      self.last = now;
      var w = (2 * Math.PI) / self.response;      // natural frequency
      var k = w * w;                               // stiffness (mass = 1)
      var c = 2 * self.damping * w;                // damping coefficient
      var steps = Math.max(1, Math.ceil(dt / (1 / 240)));
      var h = dt / steps;
      for (var i = 0; i < steps; i++) {
        var a = -k * (self.value - self.target) - c * self.velocity;
        self.velocity += a * h;
        self.value += self.velocity * h;
      }
      if (Math.abs(self.value - self.target) < self.precision && Math.abs(self.velocity) < self.precision * 8) {
        self.value = self.target; self.velocity = 0; self.raf = 0;
        self.onUpdate(self.value);
        if (self.onRest) self.onRest(self.value);
        return;
      }
      self.onUpdate(self.value);
      self.raf = requestAnimationFrame(self._tick);
    };
  }
  // Move toward a target. Starts from the current on-screen value and current velocity.
  Spring.prototype.to = function (target, o) {
    o = o || {};
    this.target = target;
    if (o.velocity != null) this.velocity = o.velocity;
    if (o.response) this.response = o.response;
    if (o.damping != null) this.damping = o.damping;
    if (mq.matches || o.instant) { this.jump(target); return this; }
    if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this._tick); }
    return this;
  };
  // Direct manipulation: follow the finger 1:1, no physics.
  Spring.prototype.set = function (v) {
    cancelAnimationFrame(this.raf); this.raf = 0;
    this.value = this.target = v; this.velocity = 0; this.onUpdate(v);
  };
  Spring.prototype.jump = function (v) { this.set(v); if (this.onRest) this.onRest(v); };
  Spring.prototype.stop = function () { cancelAnimationFrame(this.raf); this.raf = 0; this.target = this.value; };

  // Where a flick would come to rest (Apple's momentum projection).
  function project(velocity, rate) {
    rate = rate || 0.998;
    return (velocity / 1000) * rate / (1 - rate);
  }
  // Soft edge: the further past the limit, the less the element follows.
  function rubber(over, dim, c) {
    c = c || 0.55;
    var s = over < 0 ? -1 : 1, a = Math.abs(over);
    return s * (a * dim * c) / (dim + c * a);
  }
  // Release velocity from the last ~100ms of pointer movement (px per second).
  function tracker() {
    var pts = [];
    return {
      push: function (v) {
        var t = performance.now();
        pts.push({ t: t, v: v });
        while (pts.length > 2 && t - pts[0].t > 100) pts.shift();
      },
      velocity: function () {
        if (pts.length < 2) return 0;
        var a = pts[0], b = pts[pts.length - 1], dt = (b.t - a.t) / 1000;
        return dt > 0 ? (b.v - a.v) / dt : 0;
      },
      reset: function () { pts = []; }
    };
  }

  window.YQ = {
    get reduce() { return mq.matches; },
    spring: function (o) { return new Spring(o); },
    project: project,
    rubber: rubber,
    tracker: tracker
  };
})();
