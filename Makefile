build/index.html: src/html/index.html
	cp src/html/index.html build/

build/local.css: src/html/index.css
	cp src/html/index.css build/local.css

.PHONY: clean-build-targets
clean-build-targets:
	-rm build/index.*

.PHONY: build-dev
build-js-dev: clean-build-targets
	node ./esbuild.dev.mjs

.PHONY: build-prod
build-js-prod: clean-build-targets
	node ./esbuild.prod.mjs

build/xterm.css: node_modules/xterm/css/xterm.css
	cp node_modules/xterm/css/xterm.css build/

build/xterm.js: node_modules/xterm/lib/xterm.js
	cp node_modules/xterm/lib/xterm.js build/

build/littlefs.wasm: node_modules/@nemo-k-org/littlefs-wasm-preferences/dist/littlefs.wasm
	cp node_modules/@nemo-k-org/littlefs-wasm-preferences/dist/littlefs.wasm build/

.PHONY: lint-js
lint-js:
	npx eslint "src/js/**"

.PHONY: typecheck
typecheck:
	npx tsc -p .

.PHONY: build-dev
build-dev: lint-js typecheck build-js-dev build/index.html build/local.css build/xterm.css build/xterm.js build/littlefs.wasm

.PHONY: build-prod
build-prod: lint-js typecheck build-js-prod build/index.html build/local.css build/xterm.css build/xterm.js build/littlefs.wasm

.PHONY: start
start:
	cd build; python3 -m http.server

start-test: stop
	-rm -fR $(PWD)/apache/modules
	ln -sf /usr/lib/apache2/modules $(PWD)/apache/
	SERVER_ROOT=$(PWD) NEMOK_AWS_DRYRUN=1 /usr/sbin/apache2 -f $(PWD)/apache2.conf

.PHONY: stop
stop:
	if [ -f apache/httpd.pid ]; then kill -TERM `cat apache/httpd.pid`; sleep 2; fi

.PHONY: test
test: stop start-test
	npx playwright test --config=test/playwright.api.config.ts
	if [ -f apache/httpd.pid ]; then kill -TERM `cat apache/httpd.pid`; fi

.PHONY: publish
publish:
	./publish.sh nemok.org /home/qogmdthz/ nemok.org
