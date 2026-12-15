/* eslint-disable */

const path = require('path');
const shell = require('shelljs');

const appId = 'profileDemo5';
const appRoot = path.join(__dirname, '..');
const distDir = path.join(appRoot, 'dist');
const packed = path.join(distDir, appId);
const releasesDir = path.join(appRoot, 'releases');

shell.rm('-rf', distDir);
shell.mkdir('-p', packed);

const copy = shell.exec(
    `rsync -a --exclude node_modules --exclude dist --exclude releases --exclude .DS_Store "${appRoot}/" "${packed}/"`,
    { silent: true, env: Object.assign({}, process.env, { COPYFILE_DISABLE: '1' }) }
);
if (copy.code !== 0) {
    shell.echo(copy.stderr || copy.stdout || 'Failed to copy the app.');
    shell.exit(copy.code);
}

const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 12);
shell.mkdir('-p', releasesDir);
const stamped = path.join(releasesDir, `${appId}-${stamp}.tgz`);
const latest = path.join(releasesDir, `${appId}-latest.tgz`);
const archive = shell.exec(`tar -czf "${stamped}" -C "${distDir}" "${appId}"`, {
    silent: true,
    env: Object.assign({}, process.env, { COPYFILE_DISABLE: '1' }),
});
if (archive.code !== 0) {
    shell.echo(archive.stderr || archive.stdout || 'Failed to create archive.');
    shell.exit(archive.code);
}
shell.cp(stamped, latest);
shell.echo(`Release: ${stamped}`);
shell.echo(`Latest:  ${latest}`);
shell.echo('');
shell.echo('On the other computer:');
shell.echo(`  tar -xzf ${appId}-latest.tgz -C "$SPLUNK_HOME/etc/apps"`);
shell.echo(`  cd "$SPLUNK_HOME/etc/apps/${appId}"`);
shell.echo('  npm install');
shell.echo('  npm run build');
