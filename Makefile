PAGES := index upload instructions

STATIC_TARGETS := \
	$(PAGES:%=build/%.html) \
	build/css/site.css \
	build/vendor/bootstrap/bootstrap.min.css \
	build/vendor/bootstrap-icons/bootstrap-icons.min.css \
	build/vendor/bootstrap-icons/fonts/bootstrap-icons.woff2 \
	build/vendor/bootstrap-icons/fonts/bootstrap-icons.woff \
	build/fonts/Quicksand-VariableFont_wght.ttf \
	build/fonts/OFL.txt \
	build/img/nemok.svg \
	build/img/nemok-wide.svg \
	build/img/nemok-tall.svg \
	build/xterm.css \
	build/littlefs.wasm

build/%.html: src/html/%.html
	@mkdir -p $(@D)
	cp $< $@

build/css/%.css: src/css/%.css
	@mkdir -p $(@D)
	cp $< $@

build/vendor/bootstrap/%: node_modules/bootstrap/dist/css/%
	@mkdir -p $(@D)
	cp $< $@

build/vendor/bootstrap-icons/%: node_modules/bootstrap-icons/font/%
	@mkdir -p $(@D)
	cp $< $@

build/fonts/%: logo/Quicksand.zip
	@mkdir -p $(@D)
	unzip -p $< $* > $@

.PHONY: images-jpg
images-jpg:
	-mkdir -p build/img/
	-rm build/img/*.jpg
	cp src/html/img/*.jpg build/img/

build/img/%.svg: logo/svg/%.svg
	@mkdir -p $(@D)
	cp $< $@

build/xterm.css: node_modules/xterm/css/xterm.css
	cp $< $@

build/littlefs.wasm: node_modules/@nemo-k-org/littlefs-wasm-preferences/dist/littlefs.wasm
	cp $< $@

.PHONY: clean-build-targets
clean-build-targets:
	-rm -f build/upload.js build/upload.js.map build/instructions.js build/instructions.js.map

.PHONY: build-js-dev
build-js-dev: clean-build-targets
	node ./esbuild.dev.mjs

.PHONY: build-js-prod
build-js-prod: clean-build-targets
	node ./esbuild.prod.mjs

.PHONY: lint-js
lint-js:
	npx eslint "src/js/**"

.PHONY: typecheck
typecheck:
	npx tsc -p .

.PHONY: build-dev
build-dev: lint-js typecheck build-js-dev images-jpg $(STATIC_TARGETS)

.PHONY: build-prod
build-prod: lint-js typecheck build-js-prod images-jpg $(STATIC_TARGETS)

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
