/* Farm rules are independent of the DOM. All transactions validate current inventory. */
const FarmEconomy = (() => {
  const MINUTE = 60000;
  const DAY = 24 * 60 * MINUTE;
  const ANIMAL_LIMITS = Object.freeze({ chick: 6, bee: 6, cat: 1, dog: 1, fish: 6, shell: 6, cow: 6, sheep: 6 });
  const ANIMAL_PRICES = Object.freeze({ chick: 5, bee: 8, cat: 12, dog: 12, fish: 8, shell: 8, cow: 14, sheep: 12 });
  const ADULT_SALE_PRICES = Object.freeze({ chick: 20, bee: 26, cat: 34, dog: 34, fish: 26, shell: 26, cow: 45, sheep: 41 });
  const SUPPLIES = Object.freeze({ food: { price: 3, amount: 3 }, water: { price: 2, amount: 3 } });
  const MIN_SUPPLY = 3, MAX_SUPPLY = 20;
  function supplyPrice(kind, quantity) {
    if (!Number.isInteger(quantity) || quantity < MIN_SUPPLY || quantity > MAX_SUPPLY) return null;
    if (ITEMS[kind]?.seed) return ITEMS[kind].seed * quantity;
    if (!Object.hasOwn(SUPPLIES, kind)) return null;
    const { price, amount } = SUPPLIES[kind];
    return Math.ceil(quantity * price / amount);
  }
  function buySupply(farm, kind, quantity) {
    const price = supplyPrice(kind, quantity);
    if (price === null || farm.coins < price) return false;
    farm.coins -= price;
    if (ITEMS[kind]?.seed) {
      const seeds = ensure(farm).seeds;
      seeds[kind] = (seeds[kind] || 0) + quantity;
    } else farm[kind] += quantity;
    return true;
  }
  // Retain the saved 0..5 growth scale so existing adults and partial progress survive.
  const GROW_MAX = 5, GROW_DAYS = 3, AFFECTION_MAX = 5;
  const CROP_STAGES = ['种子', '发芽', '长叶', '开花', '成熟'];
  function careDay(now = Date.now()) {
    const d = new Date(now);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }
  function dailyCare(f, uid, now = Date.now()) {
    const day = careDay(now), saved = f.care[uid]?.dailyCare;
    return saved?.day === day ? { ...saved } : { day, food: false, water: false, grew: false };
  }
  const species = type => type === 'hen' ? 'chick' : type;
  function animalCapacity(f, type) {
    const key = species(type), limit = ANIMAL_LIMITS[key] || 0;
    const count = f.animals.filter(a => species(a.type) === key).length;
    return { count, limit, remaining: Math.max(0, limit - count), full: count >= limit };
  }
  const ITEMS = {
    nut: { name: '坚果', word: 'nut', icon: '🌰', price: 2, seed: 2 },
    bean: { name: '豆子', word: 'bean', icon: '🫘', price: 3, seed: 4 },
    corn: { name: '玉米', word: 'corn', icon: '🌽', price: 5, seed: 6 },
    egg: { name: '鸡蛋', word: 'egg', price: 3 },
    honey: { name: '蜂蜜', word: 'honey', price: 5 },
    pearl: { name: '珍珠', word: 'pearl', price: 6 },
    milk: { name: '牛奶', word: 'milk', price: 8 },
    wool: { name: '羊毛', word: 'wool', price: 8 },
  };
  const QUALITY = { normal: '普通', rare: '稀有', top: '顶级' };
  function rollQuality() {
    const roll = Math.random();
    // 同一次抽取决定品质，普通 75%、金色 20%、彩虹 5%。
    return roll < .75 ? 'normal' : roll < .95 ? 'rare' : 'top';
  }
  const PRODUCERS = {
    chick: { item: 'egg', legacyMinutes: 3 }, hen: { item: 'egg', legacyMinutes: 3 },
    bee: { item: 'honey', legacyMinutes: 5 }, shell: { item: 'pearl' },
    cow: { item: 'milk', growDays: 5, action: 'milk', label: '挤牛奶' },
    sheep: { item: 'wool', growDays: 5, action: 'shear', label: '剪羊毛' },
  };
  const growthDays = type => PRODUCERS[type]?.growDays || GROW_DAYS;
  const needsWater = type => type !== 'fish';
  function growFromCare(c, type, today) {
    if (today.grew || !today.food || (needsWater(type) && !today.water)) return false;
    const days = growthDays(type);
    c.growth = Math.min(GROW_MAX, (Math.round(Math.max(0, c.growth) * days) + GROW_MAX) / days);
    today.grew = true;
    return true;
  }
  const RECIPES = [
    { name: '松鼠的早餐', avatar: '🐿️', wants: { nut: 2 }, coins: 8, xp: 8 },
    { name: '兔子的野餐', avatar: '🐰', wants: { bean: 2 }, coins: 11, xp: 10 },
    { name: '小熊的玉米汤', avatar: '🐻', wants: { corn: 2 }, coins: 16, xp: 12 },
    { name: '狐狸的早餐篮', avatar: '🦊', wants: { egg: 2 }, coins: 12, xp: 10 },
    { name: '森林下午茶', avatar: '🐻', wants: { honey: 1, nut: 2 }, coins: 16, xp: 14 },
    { name: '小兔的礼物', avatar: '🐰', wants: { pearl: 1, corn: 1 }, coins: 18, xp: 16 },
  ];
  const MISSIONS = [
    { id: 'plant', title: '种下第一颗种子', hint: '开张礼包里有种子，点菜园里的空地试试。', goal: 1, reward: 5, xp: 4, stat: 'planted', action: 'field' },
    { id: 'care', title: '照顾小伙伴 3 次', hint: '喂食、喂水、摸摸头，都算一次陪伴。', goal: 3, reward: 5, xp: 4, stat: 'cared', action: 'yard' },
    { id: 'harvest', title: '收获一块农田', hint: '成熟作物会亮起来，点一下就能收进仓库。', goal: 1, reward: 5, xp: 4, stat: 'harvested', action: 'field' },
    { id: 'order', title: '完成第一张邻居订单', hint: '把收获交给邻居，拿到更多金币和经验。', goal: 1, reward: 8, xp: 5, stat: 'delivered', action: 'orders' },
    { id: 'expand', title: '把菜园扩大一点', hint: '到建设小屋解锁 3 块新农田。', goal: 1, reward: 8, xp: 6, stat: 'expanded', action: 'build' },
  ];
  function ensure(f) {
    if (!f.business) f.business = { version: 1, started: false, xp: 0, seeds: {}, products: {}, production: {}, upgrades: { beds: 0, coop: 0, irrigation: 0 }, stats: {}, claimed: [], orders: [], nextOrder: 0 };
    return f.business;
  }
  function level(f) { return 1 + Math.floor(ensure(f).xp / 25); }
  // Stable display numbers distinguish companions without changing their saved uid or care.
  function identifyAnimals(f) {
    const serials = ensure(f).animalSerials ||= {};
    f.animals.forEach(a => {
      if (Number.isInteger(a.serial) && a.serial > 0) serials[species(a.type)] = Math.max(serials[species(a.type)] || 0, a.serial);
    });
    f.animals.forEach(a => {
      if (!Number.isInteger(a.serial) || a.serial < 1) {
        const key = species(a.type);
        a.serial = serials[key] = (serials[key] || 0) + 1;
      }
    });
  }
  function addAnimal(f, type, now = Date.now()) {
    if (animalCapacity(f, type).full) return null;
    identifyAnimals(f);
    const base = type + '-' + now.toString(36);
    const b = ensure(f);
    let uid = base, suffix = 0;
    while (f.animals.some(a => a.uid === uid) || f.care[uid] || b.production[uid] || b.groundProducts?.[uid]) uid = base + '-' + (++suffix);
    const animal = { uid, type };
    f.animals.push(animal);
    f.care[uid] = { food: 2, water: 2, growth: 0, affection: 0, purchasePrice: ANIMAL_PRICES[species(type)], growCostThirds: 0, ts: now };
    identifyAnimals(f);
    return animal;
  }
  function nextOrder(f) {
    const b = ensure(f), id = ++b.nextOrder;
    const pool = level(f) >= 2 ? RECIPES : RECIPES.slice(0, 3);
    const recipe = pool[(id - 1) % pool.length];
    return { ...recipe, wants: { ...recipe.wants }, id };
  }
  function start(f, now = Date.now()) {
    const b = ensure(f);
    if (!b.started) {
      b.started = true;
      b.seeds.nut = (b.seeds.nut || 0) + 3; b.seeds.bean = (b.seeds.bean || 0) + 1;
      f.food += 3; f.water += 3;
      if (!f.animals.length) {
        const uid = 'starter-chick';
        f.animals.push({ uid, type: 'chick' }); f.care[uid] = { food: 2, water: 2, growth: 0, affection: 0, purchasePrice: 0, growCostThirds: 0, ts: now };
      }
    }
    while (b.orders.length < 3) b.orders.push(nextOrder(f));
    identifyAnimals(f);
    // A fish fed earlier today under the former two-action rule has already earned its growth.
    for (const a of f.animals) {
      const today = f.care[a.uid]?.dailyCare;
      if (a.type === 'fish' && !adult(f, a) && today?.day === careDay(now)) growFromCare(f.care[a.uid], a.type, today);
    }
    syncProducers(f, now);
  }
  function canProduce(f, a, clock, day) {
    const care = f.care[a.uid]?.dailyCare;
    return care?.day === day && care.food && care.water && (!clock.producedOn || clock.producedOn < day);
  }
  const groundCapacity = b => b.upgrades.coop ? 5 : 3;
  function needsProductionSync(f, now = Date.now()) {
    const day = careDay(now), b = ensure(f);
    return f.animals.some(a => {
      const producer = PRODUCERS[a.type], clock = b.production[a.uid];
      if (!producer || !adult(f, a)) return false;
      return clock?.pending === undefined || canProduce(f, a, clock, day) ||
        (!producer.action && clock.pending > 0 && (b.groundProducts?.[a.uid]?.count || 0) < groundCapacity(b));
    });
  }
  function appendGroundUnits(b, drop, count, qualities = []) {
    const used = new Set(Object.values(b.groundProducts || {}).filter(d => d.item === drop.item).flatMap(d => (d.units || []).map(u => u.slot)));
    let slot = 0;
    for (let i = 0; i < count; i++) {
      while (used.has(slot)) slot++;
      drop.units.push({ id: b.nextGroundId = (b.nextGroundId || 0) + 1, slot, quality: qualities[i] || 'normal' });
      used.add(slot);
    }
  }
  function normalizeGroundProducts(b) {
    // Upgrade old per-animal piles once; each unit keeps its identity and place after pickup/reload.
    for (const drop of Object.values(b.groundProducts || {})) {
      if (!drop.units) drop.units = [];
      if (drop.units.length < drop.count) appendGroundUnits(b, drop, drop.count - drop.units.length);
    }
  }
  function releaseProducts(b, uid, item, count) {
    normalizeGroundProducts(b);
    const drops = b.groundProducts ||= {};
    const drop = drops[uid] ||= { item, count: 0, units: [] };
    const clock = b.production[uid];
    appendGroundUnits(b, drop, count, clock.qualities?.splice(0, count));
    clock.pending -= count;
    drop.count += count;
    return drop.units[drop.units.length - 1];
  }
  function migrateProduction(f, a, old, producer, now) {
    const b = ensure(f), day = careDay(now);
    const clock = { pending: 0, producedOn: null };
    if (old?.careDays >= 3) clock.pending = 1; // A milking or shearing already earned.
    if (producer.action && old?.lastCareDay === day && (old.careDays === 0 || old.careDays >= 3)) clock.producedOn = day;
    const care = f.care[a.uid]?.dailyCare;
    if (old?.lastDropDay === Date.parse(day + 'T00:00:00Z') / DAY && care?.day === day && care.food && care.water && !care.grew) clock.producedOn = day;
    if (producer.legacyMinutes && Number.isFinite(old?.readyAt) && old.readyAt <= now) {
      const interval = producer.legacyMinutes * MINUTE * (b.upgrades.coop ? .8 : 1);
      const room = Math.max(0, groundCapacity(b) - (b.groundProducts?.[a.uid]?.count || 0));
      clock.pending = Math.min(room, 1 + Math.floor((now - old.readyAt) / interval));
    }
    return clock;
  }
  function syncProducers(f, now = Date.now()) {
    const b = ensure(f), day = careDay(now);
    const produced = [];
    normalizeGroundProducts(b);
    for (const a of f.animals) {
      const producer = PRODUCERS[a.type];
      if (!producer || !adult(f, a)) continue;
      let clock = b.production[a.uid];
      if (clock?.pending === undefined) clock = b.production[a.uid] = migrateProduction(f, a, clock, producer, now);
      if (canProduce(f, a, clock, day)) {
        // Roll once at production, before waiting for ground space, milking or shearing.
        const quality = rollQuality();
        (clock.qualities ||= Array(clock.pending).fill('normal')).push(quality);
        produced.push({ uid: a.uid, item: producer.item });
        clock.pending++;
        clock.producedOn = day;
      }
      if (!producer.action && clock.pending > 0) {
        const room = groundCapacity(b) - (b.groundProducts?.[a.uid]?.count || 0);
        const count = Math.min(room, clock.pending);
        if (count > 0) releaseProducts(b, a.uid, producer.item, count);
      }
    }
    return produced;
  }
  function production(f, uid) {
    const a = f.animals.find(a => a.uid === uid), b = ensure(f);
    const producer = PRODUCERS[a?.type];
    if (!producer || !adult(f, a)) return null;
    const clock = b.production[uid];
    return { item: producer.item, action: producer.action, label: producer.label,
      count: producer.action ? clock?.pending || 0 : b.groundProducts?.[uid]?.count || 0 };
  }
  function prepareLivestockProduct(f, uid) {
    const p = production(f, uid);
    if (!p?.action || !p.count) return false;
    const b = ensure(f);
    const unit = releaseProducts(b, uid, p.item, 1);
    // 挤奶、剪毛已经完成收获，草地上仅这一份可以显示品质。
    unit.revealed = true;
    return { ...p, count: 1, id: unit.id, quality: unit.quality };
  }
  function groundStock(f) {
    const counts = {};
    for (const { item, count } of Object.values(ensure(f).groundProducts || {})) counts[item] = (counts[item] || 0) + count;
    return counts;
  }
  function groundDrops(f) {
    const b = ensure(f);
    normalizeGroundProducts(b);
    // 自然掉落、出售动物时移出的待收获产物，都在拾取时揭晓。
    return Object.entries(b.groundProducts || {}).flatMap(([uid, drop]) => drop.units.map(unit => ({
      uid, item: drop.item, id: unit.id, slot: unit.slot,
      ...(unit.revealed ? { quality: unit.quality } : {}),
    })));
  }
  function pickUpProduct(f, item, now = Date.now(), id = null) {
    syncProducers(f, now);
    const b = ensure(f), drops = b.groundProducts || {};
    for (const [uid, drop] of Object.entries(drops)) {
      if (drop.item !== item) continue;
      const index = id === null ? 0 : drop.units.findIndex(unit => unit.id === id);
      if (index < 0 || !drop.units[index]) continue;
      const [unit] = drop.units.splice(index, 1);
      drop.count--;
      if (!drop.count) delete drops[uid];
      b.products[item] = (b.products[item] || 0) + 1;
      const quality = unit.quality || 'normal';
      if (quality !== 'normal') {
        const grades = (b.grades ||= {})[item] ||= { rare: 0, top: 0 };
        grades[quality]++;
      }
      b.xp++;
      syncProducers(f, now);
      return { item, count: 1, id: unit.id, quality };
    }
    return false;
  }
  function stock(f, key) { const b = ensure(f); return ITEMS[key]?.seed ? (f.fruit[key] || 0) : (b.products[key] || 0); }
  // Keep the existing totals for orders and sales. Unclassified stock from older saves is normal.
  function qualityStock(f, key) {
    const { rare = 0, top = 0 } = ensure(f).grades?.[key] || {};
    return { normal: stock(f, key) - rare - top, rare, top };
  }
  // Eggs and honey have odd base prices. Keep half coins until the whole lot is priced.
  function stockQuote(f, key) {
    if (!Object.hasOwn(ITEMS, key)) return null;
    const base = ITEMS[key].price;
    const amounts = qualityStock(f, key);
    const prices = { normal: base, rare: base * 1.5, top: base * 2 };
    const count = amounts.normal + amounts.rare + amounts.top;
    const value = amounts.normal * prices.normal + amounts.rare * prices.rare + amounts.top * prices.top;
    return { amounts, prices, count, total: Math.round(value), rounded: !Number.isInteger(value) };
  }
  function consume(f, key, count) {
    if (ITEMS[key].seed) { f.fruit[key] -= count; return; }
    const b = ensure(f), grades = b.grades?.[key];
    if (grades) {
      const extra = Math.max(0, count - qualityStock(f, key).normal);
      const rare = Math.min(extra, grades.rare);
      grades.rare -= rare;
      grades.top -= extra - rare;
    }
    b.products[key] -= count;
  }
  function ready(f, order) { return Object.entries(order.wants).every(([key, count]) => stock(f, key) >= count); }
  function deliver(f, id) {
    const b = ensure(f), index = b.orders.findIndex(o => o.id === id), order = b.orders[index];
    if (!order || !ready(f, order)) return false;
    Object.entries(order.wants).forEach(([key, count]) => consume(f, key, count));
    f.coins += order.coins; b.xp += order.xp; b.stats.delivered = (b.stats.delivered || 0) + 1;
    b.orders[index] = nextOrder(f); return order;
  }
  function plant(f, index, crop) {
    const b = ensure(f);
    if (!Number.isInteger(index) || index < 0 || index >= f.plots.length || f.plots[index] || !ITEMS[crop]?.seed || !(b.seeds[crop] > 0)) return false;
    b.seeds[crop]--; f.plots[index] = { crop, stage: 1, lastWaterDay: null };
    b.stats.planted = (b.stats.planted || 0) + 1; b.xp++; return true;
  }
  function legacyReadyAt(p) { return p.readyAt ?? (p.plantedAt + 75 * MINUTE); }
  function cropState(p, now = Date.now()) {
    if (!p || !ITEMS[p.crop]?.seed) return null;
    const lastStage = CROP_STAGES.length;
    // Existing timestamp-based plots finish on their original schedule.
    if (p.stage === undefined) {
      const ready = legacyReadyAt(p), mature = now >= ready;
      const progress = Math.max(0, (now - p.plantedAt) / (ready - p.plantedAt));
      const stage = mature ? lastStage : Math.min(lastStage - 1, 1 + Math.floor(progress * (lastStage - 1)));
      return { stage, mature, watered: !!p.watered, yieldCount: p.watered ? 3 : 2, legacy: true };
    }
    const day = careDay(now);
    const watered = !!p.lastWaterDay && day <= p.lastWaterDay;
    // A single watering is worth one stage after midnight, even after several days away.
    const stage = Math.min(lastStage, p.stage + (p.lastWaterDay && !watered ? 1 : 0));
    return { stage, mature: stage === lastStage, watered, yieldCount: 3, legacy: false };
  }
  function cropWaterCost(f) { return ensure(f).upgrades.irrigation ? 0 : 1; }
  function waterPlot(f, index, now = Date.now()) {
    const p = f.plots[index], state = cropState(p, now);
    if (!state || state.mature || state.watered) return false;
    const cost = cropWaterCost(f);
    if (f.water < cost) return false;
    f.water -= cost;
    if (state.legacy) {
      const ready = legacyReadyAt(p);
      p.watered = true;
      p.readyAt = Math.max(now, ready - (ready - p.plantedAt) * .25);
    } else {
      p.stage = state.stage;
      p.lastWaterDay = careDay(now);
    }
    return true;
  }
  function harvest(f, index, now = Date.now()) {
    const p = f.plots[index], state = cropState(p, now);
    if (!state?.mature) return false;
    const count = state.yieldCount, b = ensure(f);
    f.fruit[p.crop] = (f.fruit[p.crop] || 0) + count; f.plots[index] = null;
    b.xp += 3; b.stats.harvested = (b.stats.harvested || 0) + 1; return { crop: p.crop, count };
  }
  function upgradeInfo(f, kind) {
    const b = ensure(f);
    if (kind === 'beds') return { title: '扩建菜园', icon: '🌱', description: '增加 3 块农田，种更多作物', price: b.upgrades.beds ? 45 : 25, level: b.upgrades.beds + 2, maxed: b.upgrades.beds >= 2 };
    if (kind === 'coop') return { title: '舒适动物小屋', icon: '🏡', description: '每只动物最多可在农场留 5 份鸡蛋、蜂蜜或珍珠', price: 30, level: 2, maxed: b.upgrades.coop >= 1 };
    if (kind === 'irrigation') return { title: '菜园灌溉站', icon: '💧', description: '给作物浇水时不消耗库存里的水', price: 35, level: 3, maxed: b.upgrades.irrigation >= 1 };
    return null;
  }
  function upgrade(f, kind) {
    const info = upgradeInfo(f, kind), b = ensure(f);
    if (!info || info.maxed || f.coins < info.price || level(f) < info.level) return false;
    f.coins -= info.price; b.upgrades[kind]++;
    if (kind === 'beds') { f.plots.push(null, null, null); b.stats.expanded = (b.stats.expanded || 0) + 1; }
    b.xp += 5; return true;
  }
  function mission(f) { const b = ensure(f); return MISSIONS.find(m => !b.claimed.includes(m.id)) || null; }
  function claim(f, id) {
    const m = mission(f), b = ensure(f);
    if (!m || m.id !== id || (b.stats[m.stat] || 0) < m.goal) return false;
    b.claimed.push(id); f.coins += m.reward; b.xp += m.xp; return true;
  }
  function sell(f, key) {
    const quote = stockQuote(f, key);
    if (!(quote?.count > 0)) return false;
    consume(f, key, quote.count);
    f.coins += quote.total;
    return quote.count;
  }
  function adult(f, animal) { return animal.type === 'hen' || (f.care[animal.uid]?.growth ?? GROW_MAX) >= GROW_MAX; }
  function animalQuote(f, uid) {
    const a = f.animals.find(a => a.uid === uid); if (!a) return null;
    const c = f.care[uid] || {};
    const knownPurchase = Number.isFinite(c.purchasePrice) && c.purchasePrice >= 0;
    const knownCare = Number.isInteger(c.growCostThirds) && c.growCostThirds >= 0;
    const purchasePrice = knownPurchase ? c.purchasePrice : ANIMAL_PRICES[species(a.type)] || 0;
    // Older saves have no feeding ledger. Estimate their past growth once at the mean unit cost.
    const growCostThirds = knownCare ? c.growCostThirds : Math.round(Math.min(GROW_MAX, Math.max(0, c.growth ?? GROW_MAX)) * 2.5);
    const growCost = growCostThirds / 3, totalCost = purchasePrice + growCost;
    const price = ADULT_SALE_PRICES[species(a.type)] || 0;
    const profit = price - totalCost;
    return { purchasePrice, growCostThirds, growCost, totalCost, price, profit, profitRate: totalCost ? profit / totalCost : 0,
      estimated: !knownPurchase || !knownCare || !!c.costEstimated, sellable: price > 0 && adult(f, a) };
  }
  function careAnimal(f, uid, kind, now = Date.now()) {
    const a = f.animals.find(a => a.uid === uid);
    if (!a || !['pet', 'food', 'water'].includes(kind) || (kind === 'water' && !needsWater(a.type))) return null;
    const c = f.care[uid] || { food: 3, water: 3, growth: GROW_MAX, ts: now };
    const today = dailyCare(f, uid, now);
    if (kind !== 'pet' && (today[kind] || !(f[kind] > 0))) return null;
    const wasAdult = adult(f, a), b = ensure(f);
    let grew = false;
    f.care[uid] = c;
    if (kind === 'pet') c.affection = Math.min(AFFECTION_MAX, Math.max(0, c.affection || 0) + 1);
    else {
      if (!wasAdult) {
        const quote = animalQuote(f, uid);
        c.purchasePrice = quote.purchasePrice;
        c.growCostThirds = quote.growCostThirds + 3 * SUPPLIES[kind].price / SUPPLIES[kind].amount;
        c.costEstimated = quote.estimated;
      }
      f[kind]--; c[kind] = 3; f.hearts++; b.xp++;
      today[kind] = true;
      if (!wasAdult) grew = growFromCare(c, a.type, today);
      c.dailyCare = today;
    }
    b.stats.cared = (b.stats.cared || 0) + 1;
    const product = syncProducers(f, now).find(p => p.uid === uid);
    return { grew, grewUp: !wasAdult && adult(f, a), bonded: (c.affection || 0) >= AFFECTION_MAX, product };
  }
  function sellAnimal(f, uid, now = Date.now()) {
    const quote = animalQuote(f, uid); if (!quote?.sellable) return null;
    syncProducers(f, now);
    const b = ensure(f), pending = b.production[uid]?.pending;
    if (pending > 0) releaseProducts(b, uid, PRODUCERS[f.animals.find(a => a.uid === uid).type].item, pending);
    f.coins += quote.price; f.animals = f.animals.filter(a => a.uid !== uid);
    delete f.care[uid]; delete ensure(f).production[uid];
    return quote;
  }
  return { ITEMS, QUALITY, qualityStock, stockQuote, PRODUCERS, MISSIONS, ANIMAL_LIMITS, ANIMAL_PRICES, SUPPLIES, MIN_SUPPLY, MAX_SUPPLY, supplyPrice, buySupply, GROW_MAX, GROW_DAYS, AFFECTION_MAX, CROP_STAGES, careDay, dailyCare, growthDays, needsWater, animalCapacity, adult, animalQuote, careAnimal, sellAnimal, ensure, start, level, identifyAnimals, addAnimal, needsProductionSync, syncProducers, production, prepareLivestockProduct, groundStock, groundDrops, pickUpProduct, stock, ready, deliver, plant, cropState, cropWaterCost, waterPlot, harvest, upgradeInfo, upgrade, mission, claim, sell };
})();
