class SwitchTheme {
    selectors = {
        root: '[data-js-changer-theme]',
        wrapper: '[data-js-wrapper-theme]',
    }

    themes = {
        dark: 'dark',
        light: 'light',
    }

    stateClasses = {
        isActive: 'is-active',
        darkTheme: 'dark-theme',
    }

    storageKey = 'theme';

    constructor() {
        this.rootElement = document.querySelector(this.selectors.root);
        this.wrapperElement = this.rootElement.querySelector(this.selectors.wrapper);
        this.theme = this.themes.light
        this.initialTheme()
        this.bindEvent();
    }

    handlerClickTheme = () => {
        localStorage.setItem(this.storageKey, 
            this.isDarkTheme 
            ? this.themes.light 
            : this.themes.dark)

        document.documentElement.classList.toggle(this.stateClasses.darkTheme);
        this.wrapperElement.classList.toggle(this.stateClasses.isActive);
    }
    
    initialTheme() {
        document.documentElement.classList.toggle(this.stateClasses.darkTheme, this.isDarkTheme);
        this.wrapperElement.classList.toggle(this.stateClasses.isActive, this.isDarkTheme)
    }

    get isDarkTheme() {
        return localStorage.getItem(this.storageKey) === this.themes.dark;
    }

    bindEvent() {
        this.rootElement.addEventListener('click', this.handlerClickTheme);
    }
}

export default SwitchTheme;