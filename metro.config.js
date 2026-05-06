// metro.config.js
const { getDefaultConfig } = require('metro-config');

module.exports = (async () => {
  const defaultConfig = await getDefaultConfig();
  return {
    resolver: {
      ...defaultConfig.resolver,
      extraNodeModules: {
        ...(defaultConfig.resolver?.extraNodeModules || {}),
        // Map các import cũ sang shim
        'react-native/Libraries/Components/View/ViewPropTypes':
          require.resolve('deprecated-react-native-prop-types/DeprecatedViewPropTypes'),
        'react-native/Libraries/DeprecatedPropTypes/DeprecatedViewPropTypes':
          require.resolve('deprecated-react-native-prop-types/DeprecatedViewPropTypes'),
      },
    },
  };
})();
