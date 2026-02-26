import axios from 'axios';

// Map frontend language identifiers → Wandbox compiler names
const WANDBOX_COMPILERS = {
  'cpp':    'gcc-head',
  'c++':    'gcc-head',
  'c':      'gcc-c-head',
  'python': 'cpython-3.12.0',
  'java':   'openjdk-head',
};

export const executeCode = async (req, res) => {
  const { language, code, stdin = '' } = req.body;

  if (!code || !language) {
    return res.status(400).json({ error: 'language and code are required.' });
  }

  const compiler = WANDBOX_COMPILERS[language?.toLowerCase()];
  if (!compiler) {
    return res.status(400).json({ error: `Unsupported language: ${language}` });
  }

  try {
    const { data } = await axios.post('https://wandbox.org/api/compile.json',
      { code, compiler, stdin },
      { headers: { 'Content-Type': 'application/json' }, timeout: 20000 }
    );

    return res.json({
      stdout:        data.program_output ?? '',
      stderr:        data.program_error  ?? '',
      compile_error: data.compiler_error ?? data.compiler_message ?? '',
    });

  } catch (err) {
    console.error('Execute controller error:', err.message, err.code ?? '');
    return res.status(502).json({
      error: 'Could not reach code execution service.',
      stdout: '', stderr: '', compile_error: '',
    });
  }
};
