import { $getElById } from './utils.js';

export class Pokemon {
    /**
     * @param {{name, img, hp?, attacks}} data  
     * @param {string} suffix 
     */
    constructor({ name, img, hp = 100, attacks }, suffix) {
        this.name = name;
        this.img = img;
        this.attacks = attacks;
        this.defaultHP = hp;
        this.damageHP = hp;

        this.elName = $getElById(`name-${suffix}`);
        this.elImg = $getElById(`img-${suffix}`);
        this.elHP = $getElById(`health-${suffix}`);
        this.elProgressbar = $getElById(`progressbar-${suffix}`);

        this.elName.innerText = name;
        this.elImg.src = img;
        this.renderHP();
    }

    get isDead() {
        return this.damageHP === 0;
    }

    changeHP(count) {
        this.damageHP = Math.max(0, this.damageHP - count);
        this.renderHP();
    }

    renderHP() {
        this.renderHPLife();
        this.renderProgressbarHP();
    }

    renderHPLife() {
        const { elHP, damageHP, defaultHP } = this;
        elHP.innerText = `${damageHP} / ${defaultHP}`;
    }

    renderProgressbarHP() {
        const { elProgressbar, damageHP, defaultHP } = this;
        const percent = (damageHP / defaultHP) * 100;
        elProgressbar.style.width = `${percent}%`;
        elProgressbar.classList.remove('low', 'critical');
        if (percent < 20) {
            elProgressbar.classList.add('critical');
        } else if (percent < 60) {
            elProgressbar.classList.add('low');
        }
    }
}
