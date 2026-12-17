<script setup lang="ts">
import { computed } from 'vue';
import { useLanguage } from '../composables/useLanguage';

const { t } = useLanguage();

const contentSegments = computed(() => {
  const text = t('about.contentText');
  const byIndex = text.indexOf('CC BY 4.0');
  const cc0Index = text.indexOf('CC0 1.0 Universal');

  if (byIndex === -1 || cc0Index === -1 || cc0Index < byIndex) {
    return { before: text, middle: '', after: '' };
  }

  return {
    before: text.slice(0, byIndex),
    middle: text.slice(byIndex + 'CC BY 4.0'.length, cc0Index),
    after: text.slice(cc0Index + 'CC0 1.0 Universal'.length),
  };
});

interface LicenseItem {
  name: string;
  url: string;
  copy: string;
  licenseText?: string;
}

const MIT_PERMISSION_VUE = `Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.`;

const MIT_PERMISSION = `Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.`;

const MARKED_LICENSE_TEXT = `Copyright (c) 2018+, MarkedJS (https://github.com/markedjs/)
Copyright (c) 2011-2018, Christopher Jeffrey (https://github.com/chjj/)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

Copyright © 2004, John Gruber
http://daringfireball.net/
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.
* Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.
* Neither the name “Markdown” nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

This software is provided by the copyright holders and contributors “as is” and any express or implied warranties, including, but not limited to, the implied warranties of merchantability and fitness for a particular purpose are disclaimed. In no event shall the copyright owner or contributors be liable for any direct, indirect, incidental, special, exemplary, or consequential damages (including, but not limited to, procurement of substitute goods or services; loss of use, data, or profits; or business interruption) however caused and on any theory of liability, whether in contract, strict liability, or tort (including negligence or otherwise) arising in any way out of the use of this software, even if advised of the possibility of such damage.`;

const licenses: LicenseItem[] = [
  {
    name: 'Vue 3',
    url: 'https://github.com/vuejs/core',
    copy: 'The MIT License (MIT) · Copyright (c) 2018-present, Yuxi (Evan) You',
    licenseText: MIT_PERMISSION_VUE,
  },
  {
    name: 'Vue Router',
    url: 'https://github.com/vuejs/router',
    copy: 'The MIT License (MIT) · Copyright (c) 2019-present Eduardo San Martin Morote',
    licenseText: MIT_PERMISSION,
  },
  {
    name: 'Vite',
    url: 'https://github.com/vitejs/vite',
    copy: 'MIT License · Copyright (c) 2019-present, VoidZero Inc. and Vite contributors',
    licenseText: MIT_PERMISSION,
  },
  {
    name: 'marked',
    url: 'https://github.com/markedjs/marked',
    copy: 'MIT License · Copyright (c) 2018+, MarkedJS (https://github.com/markedjs/) · Copyright (c) 2011-2018, Christopher Jeffrey (https://github.com/chjj/) · Markdown: Copyright © 2004, John Gruber (http://daringfireball.net/)',
    licenseText: MARKED_LICENSE_TEXT,
  },
  {
    name: 'matter-js',
    url: 'https://github.com/liabru/matter-js',
    copy: 'MIT License · Copyright (c) Liam Brummitt and contributors.',
    licenseText: MIT_PERMISSION,
  },
  {
    name: 'Platane/snk',
    url: 'https://github.com/Platane/snk',
    copy: 'Contribution snake generated with Platane/snk (https://github.com/Platane/snk)',
  },
  {
    name: 'Simple Icons',
    url: 'https://github.com/simple-icons/simple-icons',
    copy: 'CC0 1.0 Universal · PyTorch icon from Simple Icons (brand trademarks belong to their respective owners)',
  },
];
</script>

<template>
  <div>
    <h2 class="section-title">{{ t('about.policiesTitle') }}</h2>
    <h3 class="about-subtitle">{{ t('about.copyrightTitle') }}</h3>
    <p class="about-text">{{ t('about.copyrightText') }}</p>

    <h2 class="section-title">{{ t('about.licensesTitle') }}</h2>
    <h3 class="about-subtitle">{{ t('about.contentTitle') }}</h3>
    <p class="about-text">{{ contentSegments.before }}<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>{{ contentSegments.middle }}<a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer">CC0 1.0 Universal</a>{{ contentSegments.after }}</p>

    <h2 class="section-title">{{ t('about.opensourceTitle') }}</h2>
    <p class="about-text">{{ t('about.opensourceIntro') }}</p>
    <div v-for="item in licenses" :key="item.name" class="license-block">
      <h3 class="license-head">
        <a :href="item.url" target="_blank" rel="noopener noreferrer">{{ item.name }}</a>
      </h3>
      <p class="license-copy">{{ item.copy }}</p>
      <pre v-if="item.licenseText" class="license-text">{{ item.licenseText }}</pre>
    </div>
  </div>
</template>

<style scoped>
.about-subtitle {
  margin: 22px 0 8px;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-strong);
}

.about-text {
  margin: 0 0 12px;
  font-size: 14px;
  line-height: 1.8;
  color: var(--text);
}

.about-text a {
  color: var(--accent);
  text-decoration: none;
}

.about-text a:hover {
  text-decoration: underline;
}

.license-block {
  margin: 18px 0;
}

.license-head {
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-strong);
}

.license-head a {
  color: var(--text-strong);
  text-decoration: none;
}

.license-head a:hover {
  color: var(--accent);
}

.license-copy {
  margin: 0 0 8px;
  font-size: 12px;
  color: var(--muted);
}

.license-text {
  margin: 0;
  padding: 12px 14px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 1.6;
  color: var(--muted);
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  overflow-x: auto;
}

@media (max-width: 640px) {
  .about-text {
    line-height: 1.75;
  }

  .license-head {
    font-size: 14px;
  }

  .license-copy {
    overflow-wrap: anywhere;
  }

  .license-text {
    font-size: 11px;
    line-height: 1.6;
    padding: 10px 12px;
  }
}
</style>
