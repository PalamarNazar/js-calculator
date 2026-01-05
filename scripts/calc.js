const rootSellector = '[data-js-calc]';

class Calc {
    selectors = {
        inputZone: '[data-js-click-zone]',
        buttonType: '[data-js-type]',
        input: '[data-js-calc-input]',
        output: '[data-js-calc-output]',
    }

    stateClasses = {
        isActive: 'is-active',
    }

    constructor(root) {
        this.root = root;
        this.inputZoneElement = this.root.querySelector(this.selectors.inputZone);
        this.inputElement = this.root.querySelector(this.selectors.input);
        this.output = this.root.querySelector(this.selectors.output);
        this.buttonElementList = this.root.querySelectorAll(this.selectors.buttonType);
        this.mu = 1e-6;
        this.symbolE = 'e'
        this.symbolSin = 'sin(';
        this.symbolDeg = '°';
        this.bindEvent();
    }

    onClickZone = () => {
        this.inputElement.focus();

        if(this.output.innerHTML !== '') {
            this.onButtonReset();
        }
    }

    inputValid = () => {
        this.inputOperationValid()
    }

    inputOperationValid() {
        let { value } = this.inputElement;
        
        this.inputElement.value = value.replace(/[^0-9+\-*/().eµsin°]/g, '');

        value = this.inputElement.value
        
        if (/[+\-*/.()]{2,}/.test(value)) {
            this.inputElement.value = value.slice(0, -1);
            return;
        }

        if (/^[+\-*/.]/.test(value)) {
            this.inputElement.value = "";
        }
    }

    onCalcButton = (event) => {
        const srcButton = event.target.closest(this.selectors.buttonType);

        const { jsType, jsValue } = srcButton.dataset;

        this.buttonElement = srcButton;

        if (jsType === 'number' || jsType === 'operator' || jsType === 'dot') {
            this.inputElement.value += jsValue;
        }

        if(this.output.innerHTML !== '') {
            this.onButtonReset();
            this.inputElement.value += jsValue;
        }

        this.inputOperationValid();
        this.onButtonsControls();
    }

    onButtonsControls() {
        const { jsValue } = this.buttonElement.dataset;

        if (jsValue === 'result') this.onButtonResult()
        else if (jsValue === 'ac') this.onButtonReset();
        else if (jsValue === 'back') this.onButtonBack();
        else if (jsValue === 'buttonE') this.onButtonE();
        else if (jsValue === 'buttonMu') this.onButtonMu();  
        else if (jsValue === 'buttonSin') this.onButtonSin();  
        else if (jsValue === 'buttonDeg') this.onButtonDeg();  
    }

    onButtonResult() {
        if(this.inputElement.value === '') return;
        
        try {
            const expr = this.inputElement.value
            // mu(µ)
            .replace(/(\d|\))\s*µ/g, `$1*${this.mu}`)
            .replace(/µ\s*(\d|\()/g, `${this.mu}*$1`)
            .replace(/µ/g, this.mu)
            // e
            .replace(/(\d|\))\s*e\b/g, '$1*Math.E')
            .replace(/\be\s*(\d|\()/g, 'Math.E*$1')
            .replace(/\be\b/g, 'Math.E')
            // deg
            .replace(/(\d+(\.\d+)?)°/g, '($1*Math.PI/180)')
            // sin
            .replace(/sin\s*\(\s*([^)°]+)\s*\)/g, 'Math.sin(($1)*Math.PI/180)')
            .replace(/cos\s*\(\s*([^)°]+)\s*\)/g, 'Math.cos(($1)*Math.PI/180)')
            .replace(/tan\s*\(\s*([^)°]+)\s*\)/g, 'Math.tan(($1)*Math.PI/180)');

            const result = new Function(`return ${expr}`)();
            this.output.innerHTML = result.toString().length > 8 
            ? `<span>${result.toFixed(3)}...</span>`
            : `<span>${result}</span>`;
        } 
        catch {
            this.output.innerHTML = `<span>error</span>`;
        }
    }

    onButtonReset() {
        this.inputElement.value = '';
        this.output.innerHTML = '';
    }

    onButtonBack() {
        this.inputElement.focus();
        this.inputElement.value = this.inputElement.value.slice(0, -1);
    }

    onButtonE() {
        if(this.inputElement.value.slice(-1) !== this.symbolE) {
            this.inputElement.value += this.symbolE;
        }
    }
    
    onButtonMu() {
        if(this.inputElement.value.slice(-1) !== 'µ') {
            this.inputElement.value += 'µ';
        }
    }

    onButtonSin() {
        const lastElementSin = this.inputElement.value.slice(-4);

        if(lastElementSin !== this.symbolSin) {
            this.inputElement.value += this.symbolSin;
        }
    }

    onButtonDeg() {
        const lastElement = parseInt(this.inputElement.value.slice(-1));

        if (typeof lastElement !== 'number' || isNaN(lastElement)) return;
        this.inputElement.value += this.symbolDeg;
    }

    onKeyDown = (event) => {
        const { code, altKey } = event;

        const isInputActive = document.activeElement === this.inputElement 

        if(code === 'Enter')  this.onButtonResult();
        if(altKey && code === 'Backspace') this.onButtonReset();
        if(code === 'Backspace') {
            this.inputElement.focus();

            if(this.output.innerHTML !== '') {
                this.onButtonReset();
            };
        }
        if (code === 'KeyE' && isInputActive) {
            event.preventDefault();
            this.onButtonE()
        };

        if(code === 'KeyS' && isInputActive) {
            event.preventDefault();
            this.onButtonSin();
        }
    }

    bindEvent() {
        this.inputZoneElement.addEventListener('click', this.onClickZone);
        this.buttonElementList.forEach(button => {
            button.addEventListener('click', this.onCalcButton);    
        });

        this.inputElement.addEventListener('input', this.inputValid);
        document.addEventListener('keydown', this.onKeyDown);
    }
};

class CalcButtonCollection {
    constructor() {
        this.root = document.querySelector(rootSellector);
        this.init();
    }

    init() {
        new Calc(this.root);
    }
};

export default CalcButtonCollection;