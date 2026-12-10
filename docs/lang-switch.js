// 言語切り替えリンクを押したら、その言語を Cookie に覚えておく。
// / にアクセスしたとき、Worker（src/index.js）がこの Cookie を Accept-Language より優先する。
document.querySelectorAll(".lang-switch a[data-lang]").forEach((link) => {
  const remember = () => {
    document.cookie = `lang=${link.dataset.lang}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;
  };
  link.addEventListener("click", remember);
  link.addEventListener("auxclick", remember); // 中クリックで新しいタブに開いたとき
});
