const fs = require('fs');
const path = require('path');
const { merge: webpackMerge } = require('webpack-merge');
const baseConfig = require('@splunk/webpack-configs/base.config').default;

const appRoot = __dirname;
const pagesDir = path.join(appRoot, 'src/pages');
const entries = fs
    .readdirSync(pagesDir)
    .filter((pageFile) => !/^\./.test(pageFile))
    .reduce((accum, page) => {
        accum[page] = path.join(pagesDir, page);
        return accum;
    }, {});

module.exports = webpackMerge(baseConfig, {
    entry: entries,
    output: {
        path: path.join(appRoot, 'appserver/static/pages'),
        filename: '[name].js',
    },
    module: {
        rules: [{ test: /\.css$/, use: 'css-loader' }],
    },
    devtool: false,
});
