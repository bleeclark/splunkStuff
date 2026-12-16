/* eslint-disable */

const fs = require('fs');
const path = require('path');
const shell = require('shelljs');
const webpack = require('webpack');

const arg = process.argv[2];
const commands = ['build', 'link', 'watch'];
const appId = 'profileDemo6';
const appRoot = path.join(__dirname, '..');

if (!arg || !commands.includes(arg)) {
    shell.echo(`Usage: node scripts/build.js <${commands.join('|')}>`);
    shell.exit(1);
}

function stampAssets() {
    const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 12);
    const templates = path.join(appRoot, 'appserver/templates');
    fs.readdirSync(templates)
        .filter((name) => name.endsWith('.html'))
        .forEach((name) => {
            const file = path.join(templates, name);
            const next = fs
                .readFileSync(file, 'utf8')
                .replace(/page_asset_version = "[^"]+"/, `page_asset_version = "${stamp}"`);
            fs.writeFileSync(file, next);
        });
    const appConf = path.join(appRoot, 'default/app.conf');
    const conf = fs
        .readFileSync(appConf, 'utf8')
        .replace(/build = \d+/, `build = ${stamp}`);
    fs.writeFileSync(appConf, conf);
    return stamp;
}

function runWebpack(watch) {
    process.chdir(appRoot);
    // eslint-disable-next-line import/no-dynamic-require, global-require
    const config = require(path.join(appRoot, 'webpack.config.js'));
    const compiler = webpack(config);
    if (!watch) {
        return new Promise((resolve, reject) => {
            compiler.run((err, stats) => {
                compiler.close(() => {
                    if (err) {
                        reject(err);
                        return;
                    }
                    if (stats.hasErrors()) {
                        reject(new Error(stats.toJson({ all: false, errors: true }).errors.map(String).join('\n')));
                        return;
                    }
                    resolve();
                });
            });
        });
    }
    shell.echo(`Watching ${appId}. Hard-refresh Splunk after each build.`);
    compiler.watch({}, (err, stats) => {
        if (err || stats.hasErrors()) {
            // eslint-disable-next-line no-console
            console.error(err || stats.toString({ colors: true }));
            return;
        }
        const stamp = stampAssets();
        shell.echo(`Rebuilt. Open the page with ?v=${stamp}`);
    });
    return null;
}

function linkApp() {
    const splunkHome = process.env.SPLUNK_HOME;
    if (!splunkHome) {
        shell.echo('Set SPLUNK_HOME to the Splunk install, then run this again.');
        shell.exit(1);
    }
    const target = path.join(splunkHome, 'etc', 'apps', appId);
    shell.mkdir('-p', path.dirname(target));
    if (shell.test('-L', target) || shell.test('-e', target)) {
        shell.rm('-rf', target);
    }
    if (shell.ln('-sf', appRoot, target).code !== 0) {
        shell.echo(`Could not link ${target}. Create it yourself:`);
        shell.echo(`  ln -sfn "${appRoot}" "${target}"`);
        shell.exit(1);
    }
    shell.echo(`Linked ${target} -> ${appRoot}`);
}

async function main() {
    if (arg === 'build') {
        await runWebpack(false);
        const stamp = stampAssets();
        shell.echo(`Built ${appId}`);
        shell.echo(`Hard-refresh with ?v=${stamp}`);
        return;
    }
    if (arg === 'watch') {
        runWebpack(true);
        return;
    }
    if (arg === 'link') {
        linkApp();
    }
}

main().catch((err) => {
    shell.echo(String(err && err.stack ? err.stack : err));
    shell.exit(1);
});
