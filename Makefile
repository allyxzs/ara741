.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara741 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara741 demo

grafico:
	./bin/ara741 grafico > assets/grafico.svg

serve:
	./bin/ara741 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara741 grafico > /tmp/ara741-grafico-check.svg
	diff assets/grafico.svg /tmp/ara741-grafico-check.svg
	./bin/ara741 demo > /dev/null
	./bin/ara741 auditar exemplo/app-vulneravel.js > /dev/null || test $$? -eq 2

clean:
	rm -rf node_modules dist
