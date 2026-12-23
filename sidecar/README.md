# Native six-stem proof of concept

This development-only helper separates one local WAV or MP3 into drums, bass, other, vocals,
guitar, and piano using native ONNX Runtime. Audio remains on the local machine, and the six output
stems are written as WAV files.

Python 3.10–3.13 is supported on platforms with matching ONNX Runtime wheels. On an Intel Mac, use
Python 3.10 because the dependency file pins the last ONNX Runtime release with a compatible
universal macOS wheel.

## Virtual environment

On macOS, follow the [Python 3.10.13 setup instructions](../README.md#set-up-python-31013-on-macos)
to install pyenv and select the project interpreter.

From the repository root, check `python --version` before creating the environment.
An existing `sidecar/.venv` keeps its original interpreter. If it uses the wrong version,
move it aside before running these commands.

```bash
rm -rf sidecar/.venv
python -m venv sidecar/.venv
sidecar/.venv/bin/python --version
sidecar/.venv/bin/python -m pip install --upgrade pip setuptools wheel
sidecar/.venv/bin/python -m pip install -r sidecar/requirements.txt
npm run dev:electron
```

The Intel macOS pin is conditional, so Apple silicon, Linux, and Windows continue to use the ONNX
Runtime version selected by `demucs-onnx`.

In the Electron app, choose **Advanced · 6 stems**, select the tracks to create, select **Separate 6
stems**, choose one WAV or MP3, and choose an output directory. The first run downloads and caches
the model. You can override the interpreter with
`AUDIO_ANALYZER_PYTHON=/absolute/path/to/python`.

This milestone intentionally does not include progress, cancellation, or packaging the Python
runtime and model.
