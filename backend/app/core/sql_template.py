class SQLTemplateEngine:

    @staticmethod
    def build(
        template: str,
        **kwargs,
    ) -> str:

        return template.format(**kwargs)