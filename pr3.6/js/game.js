import { randomRange, randomItem } from './utils.js';
import { createClickCounter } from './clickCounter.js';
import { generateLog, addLog, clearLogs } from './logger.js';
import { Pokemon } from './pokemon.js';

export class Game {
    constructor({ pokemons, controlSelector = '.control', logoSelector = '.logo' }) {
        this.pokemons = pokemons;
        this.$control = document.querySelector(controlSelector);
        this.player = null;   
        this.enemy = null;
        this.counters = [];
        this.attackButtons = [];
        this.wins = 0;
        this.isOver = false;

        document.querySelector(logoSelector).addEventListener('click', () => this.startGame());
        this.showStartScreen();
    }

    

    createButton(text, onClick) {
        const $btn = document.createElement('button');
        $btn.className = 'button';
        $btn.innerText = text;
        $btn.addEventListener('click', onClick);
        this.$control.appendChild($btn);
        return $btn;
    }

    removeButtons() {
        this.$control.querySelectorAll('.button').forEach($item => $item.remove());
    }

    showStartScreen() {
        this.removeButtons();
        this.createButton('START GAME', () => this.startGame());
    }

    renderControls() {
        this.removeButtons();
        this.counters = [];
        this.attackButtons = [];

        this.player.attacks.forEach(attack => {
            const counter = createClickCounter(attack.name, attack.maxCount);
            const label = () => `${attack.name} (${counter.left()}/${attack.maxCount})`;
            const $btn = this.createButton(label(), () => {
                this.attack(attack, counter);
                $btn.innerText = label();
                if (counter.left() === 0) $btn.disabled = true;
            });
            this.counters.push(counter);
            this.attackButtons.push($btn);
        });

        this.createButton('RESET GAME', () => this.startGame());
    }

    

    startGame() {
        this.wins = 0;
        this.isOver = false;
        clearLogs();
        console.clear();

        this.player = new Pokemon(randomItem(this.pokemons), 'character');
        this.enemy = this.createEnemy();
        this.renderControls();

        addLog(`⚔️ ${this.player.name} проти ${this.enemy.name}!`);
    }

    
    createEnemy() {
        const exclude = [this.player?.name, this.enemy?.name];
        const candidates = this.pokemons.filter(p => !exclude.includes(p.name));
        return new Pokemon(randomItem(candidates.length ? candidates : this.pokemons), 'enemy');
    }

    hit(attacker, victim, { minDamage, maxDamage }) {
        const damage = randomRange(minDamage, maxDamage);
        victim.changeHP(damage);
        addLog(generateLog(attacker, victim, damage));
    }

    attack(attack, counter) {
        if (this.isOver || !counter.click()) return;

        this.hit(this.player, this.enemy, attack);

        if (this.enemy.isDead) {
            this.wins++;
            addLog(`💥 ${this.enemy.name} переможений! Перемог: ${this.wins}`);
            this.enemy = this.createEnemy();
            addLog(`👾 З'явився новий ворог: ${this.enemy.name}`);
        } else {
            
            this.hit(this.enemy, this.player, this.enemy.attacks[0]);
            if (this.player.isDead) {
                return this.finish(`${this.enemy.name} переміг! Ваш рахунок: ${this.wins}`);
            }
        }

        if (this.counters.every(c => c.left() === 0)) {
            this.finish(`Натискання закінчились. Ваш рахунок: ${this.wins}`);
        }
    }

    finish(text) {
        this.isOver = true;
        this.attackButtons.forEach($btn => ($btn.disabled = true));
        addLog(`🏁 ${text}`);
        setTimeout(() => alert(text), 50);
    }
}
