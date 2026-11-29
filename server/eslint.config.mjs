import js from '@eslint/js';
import tseslint from 'typescript-eslint';
export default tseslint.config({ignores:['dist/**']},js.configs.recommended,...tseslint.configs.recommended,{languageOptions:{globals:{process:'readonly',console:'readonly',Buffer:'readonly',URL:'readonly',setTimeout:'readonly',clearTimeout:'readonly'}},rules:{'@typescript-eslint/no-explicit-any':'off'}});
