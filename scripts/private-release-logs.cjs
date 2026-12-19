// Only transform our own code. Keep call sites valid in callbacks and expressions.
module.exports = ({ types: t }) => ({
  name: 'private-release-logs',
  visitor: {
    CallExpression(path, state) {
      if (/[\\/]node_modules[\\/]/.test(state.filename || '')) return;
      const callee = path.node.callee;
      if (t.isMemberExpression(callee) && t.isIdentifier(callee.object, { name: 'console' }) &&
          !path.scope.hasBinding('console', true)) {
        path.replaceWith(t.unaryExpression('void', t.numericLiteral(0)));
      }
    },
  },
});
