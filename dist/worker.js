/* The parent starts a new worker for every test case. It never sends the answer. */
self.onmessage = async function ({data}) {
  const {language, source, input} = data;
  let output = "";
  const append = value => {
    const text = String(value);
    if (output.length + text.length > 262144) throw new Error("输出超过 262 144 个字符");
    output += text;
  };
  try {
    if (language === "py") {
      const lines = input.replace(/\r\n?/g, "\n").split("\n");
      let cursor = 0;
      Sk.configure({
        __future__: Sk.python3,
        output: append,
        read: name => {
          const files = Sk.builtinFiles.files;
          if (!Object.prototype.hasOwnProperty.call(files, name)) throw new Error("当前环境未收录该模块：" + name);
          return files[name];
        },
        inputfun: () => {
          if (cursor >= lines.length) throw new Error("输入已读完");
          return lines[cursor++];
        },
        inputfunTakesPrompt: true
      });
      await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody("<练习>", false, source, true));
    } else {
      const solve = new Function('"use strict";\n' + source + '\nreturn typeof solve === "function" ? solve : null;')();
      if (!solve) throw new Error("请定义 function solve(input)，并返回结果");
      const result = await solve(input);
      if (result !== undefined && result !== null) append(result);
    }
    self.postMessage({ok:true, output});
  } catch (error) {
    self.postMessage({ok:false,error:String(error).slice(0,1500)});
  }
};
