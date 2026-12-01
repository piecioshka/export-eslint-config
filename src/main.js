var path = require('path');
var fs = require('fs');

var CONFIG_FILE_NAME = '.eslintrc';

module.exports = {
    CONFIG_FILE_NAME: CONFIG_FILE_NAME,

    /**
     * Check that Node.js module is available.
     *
     * @param {string} suffix ESLint Config suffix.
     */
    check: function (suffix) {
        var stats;
        var eslintConfigModuleName = 'eslint-config-' + suffix;
        var eslintConfigPath = path.resolve('node_modules', eslintConfigModuleName);

        try {
            stats = fs.lstatSync(eslintConfigPath);
        } catch (e) {
            stats = null
        }

        if (!stats || !stats.isDirectory()) {
            throw new Error('It not a directory!');
        }

        return {
            name: eslintConfigModuleName,
            path: eslintConfigPath
        };
    },

    /**
     * Load Node.js module with ESLint configuration and returns pretty-print JSON string.
     * The output is plain JSON (no comments), so it can be parsed with JSON.parse().
     *
     * @param {{name: string, path: string}} eslintConfigModuleDescription Result of check().
     * @return {string} Pretty-print JSON.
     */
    convert: function (eslintConfigModuleDescription) {
        var eslintConfigModule = require(eslintConfigModuleDescription.path);

        return JSON.stringify(eslintConfigModule, null, 4) + '\n';
    },

    /**
     * Create new file with rules.
     */
    build: function (eslintConfigRules) {
        fs.writeFileSync(CONFIG_FILE_NAME, eslintConfigRules);
        console.log('It is saved!');
    }
};
