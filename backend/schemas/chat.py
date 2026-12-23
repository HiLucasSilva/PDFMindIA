from pydantic import BaseModel, Field, field_validator

class ChatRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=1,
        description="Pergunta enviada pelo usuário sobre o documento.",
        examples=["Quais são os principais assuntos deste documento?"],
    )

    @field_validator("question")
    @classmethod
    def validate_question(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("A pergunta não pode conter apenas espaços.")

        return value
