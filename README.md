# Audio Analyzer (audio-analyzer)

An audo analyzer project that allows you to upload an audio file and split it between the following tracks:

- Vocals
- Drums
- Bass
- Other (guitars and other instruments)

## Native six-stem sidecar

The Electron app's Advanced separation option uses a local Python sidecar to run the native
six-stem Demucs model. It adds dedicated guitar and piano tracks to the four basic stems and writes
only the selected WAV outputs to a local folder; audio is never uploaded to a server.

### Set up Python 3.10.13 on macOS

Only Advanced separation needs Python. If you use zsh, install pyenv with Homebrew and
restart your shell after configuring it.

```bash
brew install pyenv
```

Add these lines to `~/.zshrc` once, then open a new terminal window.

```zsh
export PYENV_ROOT="$HOME/.pyenv"
export PATH="$PYENV_ROOT/bin:$PATH"
command -v pyenv >/dev/null || export PATH="$PYENV_ROOT/bin:$PATH"
eval "$(pyenv init - zsh)"
```

From the repository root, with any virtual environment deactivated, install Python 3.10.13
and select it for this project.

```bash
pyenv install -s 3.10.13
pyenv local 3.10.13
python --version
```

Expect `Python 3.10.13`. The `-s` flag skips installation if that version is already installed.
`pyenv local` writes a `.python-version` file that applies to this directory and its
subdirectories without changing your global Python version.

Continue with the [sidecar setup guide](sidecar/README.md#virtual-environment) to create the
virtual environment and install the audio dependencies.

## Install the dependencies

```bash
npm install
```

### Start the app in development mode (hot-code reloading, error reporting, etc.)

```bash
quasar dev:electron
```

### Lint the files

```bash
npm run lint
```

### Format the files

```bash
npm run format
```

### Build the app for production

```bash
quasar build
```

### Customize the configuration

See [Configuring quasar.config.js](https://v2.quasar.dev/quasar-cli-vite/quasar-config-js).
