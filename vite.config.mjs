import {defineConfig} from 'vite';
export default defineConfig({base:'./',assetsInclude:['**/*.glb'],define:{__QA__:JSON.stringify(process.env.TAR_QA==='1')},build:{target:'es2022',assetsInlineLimit:2000000,cssCodeSplit:false,rollupOptions:{output:{inlineDynamicImports:true}}}})
