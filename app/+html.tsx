import React, {type PropsWithChildren} from 'react';
import {ScrollViewStyleReset} from 'expo-router/html';
export default function Root({children}:PropsWithChildren){
  return <html lang="en" data-field-guide="coast"><head>
    <meta charSet="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
    <ScrollViewStyleReset/>
    <link rel="stylesheet" href="/field-guide-design.css"/>
  </head><body>{children}</body></html>;
}
